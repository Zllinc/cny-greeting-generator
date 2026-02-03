# 背景图素材文件夹

## 文件命名规范

请将下载的背景图按以下命名规则放在此文件夹：

```
papercut_bg.png     # 国潮剪纸背景（推荐尺寸：1080x1920）
chinese_bg.png      # 新中式背景（推荐尺寸：1080x1920）
pixel_bg.png        # 像素喜庆背景（推荐尺寸：1080x1920）
```

## 素材来源推荐

- Canva 可画：https://www.canva.cn/templates/?query=春节海报
- 稿定设计：https://www.gaoding.com/s?q=春节海报
- 创客贴：https://www.chuangkit.com

## 上传到云存储

放好图片后，执行：

```bash
cd /Users/cunzili/Desktop/lzc
npm install wx-server-sdk --save-dev
node scripts/upload-assets.js
```

上传成功后，会在 `frontend/data/assetConfig.json` 生成云存储路径配置。

