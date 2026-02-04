# 动态分享封面图配置（支持在线修改）

## 🎯 优势

- ✅ **无需重新编译**：修改云数据库即可更新封面图
- ✅ **实时生效**：用户下次打开小程序时自动获取新配置
- ✅ **灵活管理**：支持多版本、A/B测试等
- ✅ **降级方案**：如果配置失败，自动使用 Canvas 生成

---

## 📋 初始设置步骤

### 1. 上传图片到云存储

1. 打开微信开发者工具
2. 点击顶部 **"云开发"** 按钮
3. 进入 **"存储"** 标签
4. 点击 **"上传文件"**
5. 选择压缩后的 `share-cover.jpg`（推荐 < 100KB）
6. 设置云路径：`share-covers/share-cover.jpg`
7. 上传完成后，**复制文件 ID**

**文件 ID 格式**：
```
cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png
```

---

### 2. 部署云函数

1. 在微信开发者工具中，找到 `cloudfunctions/getShareCoverConfig`
2. **右键点击** `getShareCoverConfig` 文件夹
3. 选择 **"上传并部署：云端安装依赖"**
4. 等待上传完成

---

### 3. 创建云数据库集合

1. 打开微信开发者工具
2. 点击顶部 **"云开发"** 按钮
3. 进入 **"数据库"** 标签
4. 点击 **"+"** 创建新集合
5. 集合名称：`app_config`
6. 点击 **"确定"**

---

### 4. 添加配置数据

#### 方式 A：云开发控制台（推荐）✅

1. 在 **"数据库"** 标签中，找到 `app_config` 集合
2. 点击 **"添加记录"**
3. 填写以下内容：

**字段名**：`_id`  
**值**：`share_cover_file_id`

**字段名**：`value`  
**值**：`cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png`  
（替换为你复制的文件 ID）

4. 点击 **"确定"**

#### 方式 B：使用云函数初始化（推荐）✅✅

**更简单的方式**：

1. **修改云函数配置**：
   - 打开 `cloudfunctions/initShareCoverConfig/index.js`
   - 找到 `DEFAULT_FILE_ID` 常量
   - 将值改为你的文件 ID：
     ```javascript
     const DEFAULT_FILE_ID = 'cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png';
     ```

2. **部署云函数**：
   - 右键 `cloudfunctions/initShareCoverConfig`
   - 选择 **"上传并部署：云端安装依赖"**

3. **调用云函数**：
   - 打开云开发控制台 → 云函数
   - 找到 `initShareCoverConfig`
   - 点击 **"测试"** 或 **"调用"**
   - 查看返回结果，应该显示 `success: true`

4. **验证配置**：
   - 打开数据库 → `app_config` 集合
   - 应该能看到 `share_cover_file_id` 记录

---

### 5. 测试

1. **重新编译小程序**
2. **打开首页或结果页**
3. **点击分享按钮**
4. **检查分享卡片是否显示你的图片**

---

## 🔄 在线修改封面图

### 方法 1：替换云存储文件（推荐）✅

1. **上传新图片到云存储**
   - 使用**相同的云路径**（覆盖原文件）
   - 或使用**新路径**（需要更新数据库）

2. **如果使用新路径，更新数据库**：
   - 打开云开发控制台 → 数据库 → `app_config`
   - 找到 `share_cover_file_id` 记录
   - 修改 `value` 字段为新文件 ID
   - 保存

3. **清除缓存**（可选）：
   - 用户下次打开小程序时会自动获取新配置
   - 如需立即生效，可以清除小程序缓存

### 方法 2：直接修改数据库

1. 打开云开发控制台 → 数据库 → `app_config`
2. 找到 `share_cover_file_id` 记录
3. 修改 `value` 字段为新文件 ID
4. 保存

**注意**：新文件 ID 必须已经上传到云存储

---

## 📝 数据结构

### 云数据库集合：`app_config`

**记录结构**：
```json
{
  "_id": "share_cover_file_id",
  "value": "cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png"
}
```

**字段说明**：
- `_id`：配置键名（固定为 `share_cover_file_id`）
- `value`：云存储文件 ID（格式：`cloud://xxx/xxx.jpg`）

---

## 🎨 扩展：支持多版本封面图

如果需要根据场景使用不同的封面图，可以扩展配置：

```json
{
  "_id": "share_cover_config",
  "default": "cloud://xxx/share-covers/default.jpg",
  "moments": "cloud://xxx/share-covers/moments.jpg",
  "family": "cloud://xxx/share-covers/family.jpg"
}
```

然后修改云函数和前端代码来支持场景选择。

---

## 🐛 故障排查

### 问题 1：分享图片不显示

**检查步骤**：
1. 云函数是否已部署？
2. 云数据库集合 `app_config` 是否存在？
3. 记录 `share_cover_file_id` 是否存在？
4. `value` 字段是否正确（文件 ID 格式）？
5. 云存储文件是否存在？

**调试方法**：
```javascript
// 在控制台检查
wx.cloud.callFunction({
  name: 'getShareCoverConfig'
}).then(res => {
  console.log('配置结果:', res.result);
});
```

### 问题 2：修改后不生效

**原因**：前端有缓存机制（24小时）

**解决**：
1. 等待 24 小时后自动刷新
2. 或清除小程序缓存（删除小程序重新添加）
3. 或修改代码，添加强制刷新机制

### 问题 3：想切换回 Canvas 生成

**方法**：将数据库中的 `value` 字段设置为空字符串 `""`

---

## 📚 相关文件

- `frontend/cloudfunctions/getShareCoverConfig/index.js` - 云函数（读取配置）
- `frontend/cloudfunctions/initShareCoverConfig/index.js` - 云函数（初始化配置）
- `frontend/app.js` - 应用入口（调用云函数）
- `frontend/utils/shareCoverCloud.js` - 工具函数（获取图片 URL）
- `frontend/pages/home/index.js` - 首页（使用分享封面）
- `frontend/pages/result/index.js` - 结果页（使用分享封面）

---

## ✅ 总结

**优势**：
- ✅ 无需重新编译代码
- ✅ 可以随时在线修改
- ✅ 支持实时更新
- ✅ 有降级方案

**使用流程**：
1. 上传图片到云存储
2. 部署云函数
3. 创建数据库集合并添加配置
4. 测试验证
5. 后续修改只需更新数据库即可

