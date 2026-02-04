# 分享封面图故障排查

## 🔍 问题现象

日志显示：
```
✅ [app] 分享封面配置加载成功: cloud://xxx/share-covers/share-cover.png
✅ [shareCoverCloud] 获取成功: （空）
✅ [shareCover] Canvas 生成成功: （降级到 Canvas）
```

说明配置已加载，但 `getTempFileURL` 返回的 URL 为空。

---

## 📋 排查步骤

### 1. 验证云存储文件是否存在

1. 打开微信开发者工具
2. 点击顶部 **"云开发"** 按钮
3. 进入 **"存储"** 标签
4. 检查 `share-covers/share-cover.png` 文件是否存在
5. 如果不存在，重新上传文件

### 2. 验证文件 ID 格式

**正确的文件 ID 格式**：
```
cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png
```

**格式说明**：
- 必须以 `cloud://` 开头
- 包含环境 ID 和文件路径
- 路径区分大小写

### 3. 检查数据库配置

1. 打开云开发控制台 → 数据库 → `app_config`
2. 找到 `share_cover_file_id` 记录
3. 检查 `value` 字段是否与云存储中的文件 ID 完全一致
4. 注意：文件 ID 必须**完全匹配**，包括大小写

### 4. 测试云函数

在控制台执行：
```javascript
wx.cloud.callFunction({
  name: 'getShareCoverConfig'
}).then(res => {
  console.log('配置结果:', res.result);
});
```

应该返回：
```json
{
  "success": true,
  "fileID": "cloud://xxx/share-covers/share-cover.png",
  "message": "获取成功"
}
```

### 5. 测试 getTempFileURL

在控制台执行：
```javascript
wx.cloud.getTempFileURL({
  fileList: ['cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png']
}).then(res => {
  console.log('临时 URL 结果:', res);
  console.log('fileList:', res.fileList);
  if (res.fileList && res.fileList[0]) {
    console.log('tempFileURL:', res.fileList[0].tempFileURL);
    console.log('errMsg:', res.fileList[0].errMsg);
  }
});
```

**如果返回错误**：
- `errMsg: "file not exist"` → 文件不存在，需要重新上传
- `errMsg: "permission denied"` → 权限问题，检查云存储权限设置
- `tempFileURL` 为空 → 可能是文件格式或路径问题

---

## 🔧 常见问题解决

### 问题 1：文件不存在

**症状**：`getTempFileURL` 返回 `errMsg: "file not exist"`

**解决**：
1. 重新上传文件到云存储
2. 复制新的文件 ID
3. 更新数据库配置

### 问题 2：文件 ID 格式错误

**症状**：`getTempFileURL` 返回错误或 `tempFileURL` 为空

**解决**：
1. 在云存储中，右键点击文件 → "复制文件 ID"
2. 确保文件 ID 格式正确（以 `cloud://` 开头）
3. 更新数据库配置

### 问题 3：权限问题

**症状**：`getTempFileURL` 返回 `permission denied`

**解决**：
1. 检查云存储权限设置
2. 确保文件是公开可读的（或小程序有权限访问）

### 问题 4：配置加载时机问题

**症状**：页面加载时配置还未加载完成

**解决**：
- 已添加等待机制（最多等待 2 秒）
- 如果还是不行，可以在 `app.js` 中添加配置加载完成的回调

---

## 🧪 调试代码

在 `app.js` 中添加：
```javascript
async loadShareCoverConfig() {
  try {
    const res = await wx.cloud.callFunction({
      name: 'getShareCoverConfig'
    });
    
    console.log('🔍 [app] 云函数返回:', res);
    
    if (res.result && res.result.success && res.result.fileID) {
      this.globalData.shareCoverFileID = res.result.fileID;
      console.log('✅ [app] 分享封面配置加载成功:', res.result.fileID);
      
      // 立即测试获取临时 URL
      wx.cloud.getTempFileURL({
        fileList: [res.result.fileID]
      }).then(tempRes => {
        console.log('🔍 [app] getTempFileURL 测试:', tempRes);
        if (tempRes.fileList && tempRes.fileList[0]) {
          console.log('🔍 [app] tempFileURL:', tempRes.fileList[0].tempFileURL);
          console.log('🔍 [app] errMsg:', tempRes.fileList[0].errMsg);
        }
      });
    } else {
      console.log('ℹ️ [app] 未配置分享封面，将使用 Canvas 生成');
    }
  } catch (error) {
    console.warn('⚠️ [app] 获取分享封面配置失败，使用 Canvas 生成:', error);
  }
}
```

---

## ✅ 验证步骤

1. **重新编译小程序**
2. **打开控制台，查看日志**：
   - 应该看到 `🔍 [shareCoverCloud] 开始获取临时 URL`
   - 应该看到 `🔍 [shareCoverCloud] getTempFileURL 返回`
   - 应该看到 `🔍 [shareCoverCloud] fileInfo`
   - 应该看到 `✅ [shareCoverCloud] 获取成功:` 后面有 URL

3. **如果 URL 还是空的**：
   - 检查 `fileInfo.errMsg` 的值
   - 检查云存储文件是否存在
   - 检查文件 ID 是否正确

---

## 📝 临时解决方案

如果问题无法立即解决，可以：

1. **使用 Canvas 生成**（当前降级方案）
2. **直接使用云存储的 HTTP URL**（如果文件是公开的）：
   ```javascript
   // 在云存储中，右键文件 → "复制 HTTP 链接"
   // 然后直接在代码中使用
   imageUrl: 'https://xxx.tcb.qcloud.la/share-covers/share-cover.png'
   ```

---

## 🆘 如果还是不行

请提供以下信息：
1. 云存储文件是否存在？
2. 文件 ID 是什么？（从云存储复制）
3. 数据库中的 `value` 字段是什么？
4. `getTempFileURL` 的完整返回结果（包括 `errMsg`）

