# 图片压缩指南

## ⚠️ 当前问题

你的 `share-cover.png` 文件大小为 **1.7MB**，远超微信分享封面的 **128KB** 限制！

这会导致：
- ❌ 分享时图片不显示
- ❌ 分享功能可能失败
- ❌ 用户体验差

## ✅ 解决方案

### 方法 1：在线压缩工具（推荐）

1. **TinyPNG**（推荐）
   - 网址：https://tinypng.com/
   - 支持 PNG 和 JPG
   - 压缩率高，质量损失小
   - 免费，无需注册

2. **ImageOptim**（Mac）
   - 下载：https://imageoptim.com/
   - 本地压缩工具
   - 支持批量压缩

3. **Squoosh**（Google 出品）
   - 网址：https://squoosh.app/
   - 可实时预览压缩效果
   - 支持多种格式

### 方法 2：使用 JPG 格式（更小）

1. 将 PNG 转换为 JPG
2. 质量设置为 80-85%
3. 通常可以压缩到 50-100KB

### 方法 3：调整图片尺寸

1. **推荐尺寸**：500px × 400px（5:4 比例）
2. 如果原图更大，先缩小尺寸再压缩
3. 使用 Photoshop、GIMP 或在线工具调整

## 📋 压缩步骤

### 使用 TinyPNG（最简单）

1. 访问 https://tinypng.com/
2. 上传 `share-cover.png`
3. 等待压缩完成
4. 下载压缩后的图片
5. 替换 `frontend/images/share-cover.png`
6. 检查文件大小是否 < 128KB

### 使用 Photoshop

1. 打开图片
2. 文件 → 导出 → 存储为 Web 所用格式
3. 选择 PNG-24 或 JPG
4. 调整质量滑块，直到文件大小 < 128KB
5. 保存

## ✅ 压缩后检查

压缩完成后，运行以下命令检查：

```bash
ls -lh frontend/images/share-cover.png
```

应该显示类似：
```
-rw-r--r--  1 user  staff    95K  Feb  3 10:00 share-cover.png
```

**目标**：文件大小 < 128KB（131,072 字节）

## 🎯 推荐配置

- **格式**：JPG（文件更小）
- **尺寸**：500px × 400px
- **质量**：80-85%
- **文件大小**：50-100KB

