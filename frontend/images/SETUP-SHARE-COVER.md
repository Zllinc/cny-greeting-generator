# 设置云存储分享封面图（不占用代码包空间）

## 📋 步骤

### 1. 准备图片

1. **压缩图片**（必须）
   - 推荐大小：**500x400px**（5:4 比例）
   - 文件大小：**< 100KB**（推荐 50-80KB）
   - 格式：`.jpg` 或 `.png`

2. **压缩工具**
   - 在线工具：https://tinypng.com/
   - 或使用图片编辑软件

---

### 2. 上传到云存储

#### 方式 A：云开发控制台（推荐）✅

1. 打开微信开发者工具
2. 点击顶部 **"云开发"** 按钮
3. 进入 **"存储"** 标签
4. 点击 **"上传文件"**
5. 选择压缩后的 `share-cover.jpg`
6. 设置云路径：`share-covers/share-cover.jpg`
7. 点击 **"上传"**
8. 上传完成后，**复制文件 ID**（格式：`cloud://xxx/xxx.jpg`）

#### 方式 B：Node.js 脚本（批量上传）

```bash
# 修改 scripts/upload-assets.js，添加分享封面图上传
cd /Users/cunzili/Desktop/lzc
node scripts/upload-assets.js
```

---

### 3. 配置文件 ID

1. 打开 `frontend/app.js`
2. 找到 `shareCoverFileID` 配置项
3. 将复制的文件 ID 填入：

```javascript
globalData: {
  // ...
  shareCoverFileID: "cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.jpg"
}
```

---

### 4. 测试

1. **重新编译小程序**
2. **打开首页或结果页**
3. **点击分享按钮**
4. **检查分享卡片是否显示你的图片**

---

## ✅ 优势

- ✅ **不占用代码包空间**（图片在云存储）
- ✅ **可以随时更新**（替换云存储文件即可）
- ✅ **自动缓存**（24小时缓存，减少请求）
- ✅ **降级方案**（如果云存储失败，自动使用 Canvas 生成）

---

## 🔄 更新图片

1. **上传新图片到云存储**（覆盖原文件或使用新文件名）
2. **更新 `app.js` 中的 `shareCoverFileID`**
3. **清除缓存**（可选，代码会自动在 24 小时后刷新）

```javascript
// 在控制台执行（用于立即刷新）
const { clearCache } = require('./utils/shareCoverCloud');
clearCache();
```

---

## 📝 注意事项

1. **图片大小限制**
   - 微信分享图片建议：**< 128KB**
   - 云存储单个文件：**< 50MB**（但分享建议 < 128KB）

2. **图片比例**
   - 推荐：**5:4**（500x400px）
   - 其他比例可能被裁剪

3. **文件 ID 格式**
   - 正确：`cloud://环境ID/路径/文件名.jpg`
   - 错误：临时 URL（`https://xxx`）

4. **缓存机制**
   - 图片 URL 会缓存 24 小时
   - 更新图片后，24 小时内可能显示旧图
   - 如需立即更新，清除缓存或等待 24 小时

---

## 🐛 故障排查

### 问题 1：分享图片不显示

**检查**：
1. `shareCoverFileID` 是否已配置？
2. 文件 ID 格式是否正确？
3. 云存储文件是否存在？
4. 网络是否正常？

**解决**：
```javascript
// 在控制台检查
const app = getApp();
console.log('shareCoverFileID:', app.globalData.shareCoverFileID);
```

### 问题 2：图片显示但被裁剪

**原因**：图片比例不符合 5:4

**解决**：重新裁剪图片为 500x400px

### 问题 3：想切换回 Canvas 生成

**解决**：将 `shareCoverFileID` 设置为空字符串：

```javascript
shareCoverFileID: "" // 使用 Canvas 生成
```

---

## 📚 相关文件

- `frontend/utils/shareCoverCloud.js` - 云存储图片获取工具
- `frontend/app.js` - 配置文件 ID
- `frontend/pages/home/index.js` - 首页分享封面
- `frontend/pages/result/index.js` - 结果页分享封面


