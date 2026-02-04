# 分享封面图上传方案

## 📋 方案对比

| 方案 | 适用场景 | 优点 | 缺点 |
|-----|---------|------|------|
| **前端直接上传** ✅ | 用户上传的图片 | 简单、快速、无需云函数 | 需要用户操作 |
| **云函数上传** | 管理员上传固定资源 | 可批量处理、可验证权限 | 需要 Base64 转换，代码复杂 |
| **云开发控制台** ✅✅ | 管理员上传固定资源 | 最简单、无需代码 | 需要手动操作 |
| **Node.js 脚本** ✅ | 批量上传、CI/CD | 自动化、适合批量 | 需要本地环境 |

---

## 🎯 推荐方案

### 方案 1：云开发控制台上传（最简单）✅✅

**适用场景**：上传固定的分享封面图（如 `share-cover.png`）

**步骤**：
1. 打开微信开发者工具
2. 点击顶部 **"云开发"** 按钮
3. 进入 **"存储"** 标签
4. 点击 **"上传文件"**
5. 选择 `share-cover.png`（建议先压缩到 < 100KB）
6. 设置云路径：`share-covers/share-cover.jpg`
7. 上传完成后，复制 **文件 ID**（格式：`cloud://xxx/xxx.jpg`）

**在代码中使用**：
```javascript
// 方式 1：直接使用文件 ID
imageUrl: 'cloud://cloud1-xxx/share-covers/share-cover.jpg'

// 方式 2：获取临时 URL（用于分享）
wx.cloud.getTempFileURL({
  fileList: ['cloud://cloud1-xxx/share-covers/share-cover.jpg']
}).then(res => {
  const imageUrl = res.fileList[0].tempFileURL;
  // 使用 imageUrl
});
```

---

### 方案 2：前端直接上传（用户上传）✅

**适用场景**：用户自定义分享封面图

**代码示例**：
```javascript
// 在 pages/home/index.js 或 pages/result/index.js
async uploadShareCover() {
  // 1. 选择图片
  const res = await wx.chooseMedia({
    count: 1,
    mediaType: ['image'],
    sizeType: ['compressed']
  });
  
  const tempFilePath = res.tempFiles[0].tempFilePath;
  
  // 2. 上传到云存储
  const cloudPath = `share-covers/${Date.now()}.jpg`;
  const uploadRes = await wx.cloud.uploadFile({
    cloudPath,
    filePath: tempFilePath
  });
  
  // 3. 获取临时 URL
  const urlRes = await wx.cloud.getTempFileURL({
    fileList: [uploadRes.fileID]
  });
  
  const imageUrl = urlRes.fileList[0].tempFileURL;
  
  // 4. 保存到本地存储
  wx.setStorageSync('customShareCover', imageUrl);
  
  wx.showToast({ title: '上传成功' });
}
```

---

### 方案 3：云函数上传（不推荐，仅作参考）

**适用场景**：需要权限验证、批量处理

**步骤**：
1. 部署 `uploadShareCover` 云函数
2. 前端将图片转换为 Base64
3. 调用云函数上传

**代码示例**：
```javascript
// 前端：将图片转为 Base64
const fs = wx.getFileSystemManager();
const base64 = fs.readFileSync(tempFilePath, 'base64');
const fileContent = `data:image/jpeg;base64,${base64}`;

// 调用云函数
const res = await wx.cloud.callFunction({
  name: 'uploadShareCover',
  data: {
    fileContent,
    cloudPath: 'share-covers/custom-cover.jpg',
    fileName: 'custom-cover.jpg'
  }
});

if (res.result.success) {
  const fileID = res.result.fileID;
  // 使用 fileID
}
```

**缺点**：
- ⚠️ 需要 Base64 转换，代码复杂
- ⚠️ Base64 会增加约 33% 的数据量
- ⚠️ 云函数有超时限制（不适合大文件）

---

### 方案 4：Node.js 脚本上传（批量上传）✅

**适用场景**：批量上传、CI/CD 自动化

**使用现有脚本**：
```bash
# 修改 scripts/upload-assets.js，添加分享封面图上传
cd /Users/cunzili/Desktop/lzc
node scripts/upload-assets.js
```

**或创建新脚本**：
```javascript
// scripts/upload-share-cover.js
const cloud = require('wx-server-sdk');
const fs = require('fs');
const path = require('path');

cloud.init({
  env: 'YOUR_CLOUD_ENV_ID'
});

async function upload() {
  const localPath = path.join(__dirname, '../frontend/images/share-cover.png');
  const cloudPath = 'share-covers/share-cover.jpg';
  
  const result = await cloud.uploadFile({
    cloudPath,
    fileContent: fs.createReadStream(localPath)
  });
  
  console.log('✅ 上传成功:', result.fileID);
}

upload().catch(console.error);
```

---

## 🎨 当前实现

当前代码使用 **Canvas 动态生成分享封面**，不依赖静态图片文件。

**优点**：
- ✅ 不占用代码包空间
- ✅ 可以动态调整内容
- ✅ 无需上传图片

**如果想使用固定图片**：
1. 压缩 `share-cover.png` 到 < 100KB
2. 使用方案 1（云开发控制台）上传
3. 修改 `onShareAppMessage` 使用云存储 URL

---

## 📝 总结

**最佳实践**：
- 🎯 **固定资源**：云开发控制台上传（方案 1）
- 🎯 **用户上传**：前端直接上传（方案 2）
- 🎯 **批量处理**：Node.js 脚本（方案 4）
- ❌ **不推荐**：云函数上传（方案 3）- 除非有特殊需求


