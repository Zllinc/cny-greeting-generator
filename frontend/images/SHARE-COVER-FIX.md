# 分享封面图优化方案

## ⚠️ 问题

`share-cover.png` 文件大小为 **1.7MB**，导致代码包超过 2MB 限制，无法上传。

## ✅ 解决方案（3选1）

### 方案 1：压缩图片（推荐）

1. **使用 TinyPNG 压缩**
   - 访问：https://tinypng.com/
   - 上传 `share-cover.png`
   - 下载压缩后的图片
   - 替换原文件

2. **目标大小**：< 100KB（推荐 50-80KB）

3. **压缩后**：
   - 从 `packOptions.ignore` 中移除 `images/share-cover.png`
   - 代码会自动使用压缩后的图片

### 方案 2：上传到云存储（最佳实践）

1. **上传图片到云存储**
   ```javascript
   // 在云开发控制台或使用代码上传
   wx.cloud.uploadFile({
     cloudPath: 'share-cover.jpg',
     filePath: '/images/share-cover.png'
   })
   ```

2. **获取网络 URL**
   ```javascript
   wx.cloud.getTempFileURL({
     fileList: ['cloud://xxx/share-cover.jpg']
   })
   ```

3. **修改代码使用网络 URL**
   ```javascript
   // 在 onShareAppMessage 中
   imageUrl: 'https://xxx.tcb.qcloud.la/share-cover.jpg'
   ```

### 方案 3：使用 Canvas 生成（当前方案）

当前代码已使用 Canvas 动态生成分享封面，无需静态图片。

**优点**：
- ✅ 不占用代码包空间
- ✅ 可以动态调整内容
- ✅ 文件大小可控

**缺点**：
- ⚠️ 需要运行时生成（首次可能稍慢）

---

## 📋 当前配置

已配置 `packOptions.ignore` 排除 `images/share-cover.png`，代码包不会包含此文件。

如果压缩后想使用，需要：
1. 压缩图片到 < 100KB
2. 从 `packOptions.ignore` 中移除 `images/share-cover.png`
3. 修改代码使用本地路径


