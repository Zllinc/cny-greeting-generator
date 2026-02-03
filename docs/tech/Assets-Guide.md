# 素材资源指南

本文档说明如何为小程序准备和管理素材资源（背景图、装饰元素等）。

---

## 一、素材存储方案对比

| 方案 | 优点 | 缺点 | 适用场景 |
|-----|------|------|---------|
| **代码生成装饰元素** ✅ | 无需外部文件、包体积小 | 效果简单 | MVP 快速验证 |
| **云存储** ✅ | 自动 CDN、热更新、不占包体积 | 需手动上传 | 正式上线 |
| **随包发布** | 无需网络、加载快 | 占包体积（限 2MB）、无法热更新 | 小尺寸素材 |

**当前方案**：  
- **装饰元素**：用代码生成（福字、灯笼、祥云等）→ 见 `frontend/utils/decorations.js`
- **背景图**：推荐用云存储（可选）

---

## 二、代码生成装饰元素（已实现）

✅ 已在 `frontend/utils/decorations.js` 中实现以下元素：

- `drawFuChar()` - 福字
- `drawLantern()` - 灯笼
- `drawCloud()` - 祥云
- `drawPaperCut()` - 剪纸花纹
- `drawFirework()` - 烟花
- `drawGoldBorder()` - 金色边框
- `drawRedEnvelope()` - 红包

**使用示例**（已在 `pages/result/index.js` 中集成）：

```javascript
const { applyDecorations } = require("../../utils/decorations");

// 在 Canvas 上绘制装饰
applyDecorations(ctx, width, height, 'papercut_01');
```

**优点**：
- ✅ 无需下载外部素材
- ✅ 不占包体积
- ✅ 可随时调整样式

---

## 三、如何添加真实背景图（可选）

如果你想用真实的春节背景图替代纯色背景，可以：

### 方案 A：上传到云存储（推荐）

**步骤 1：准备素材**

创建目录并放入图片：

```bash
mkdir -p assets/backgrounds
# 将背景图（.png / .jpg）放到这个目录
```

**推荐尺寸**：
- 海报背景：`1080 x 1920` px（竖版）
- 头像挂件背景：`1080 x 1080` px（方形）

**步骤 2：使用上传脚本**

我已经生成了批量上传脚本 `scripts/upload-assets.js`：

```bash
cd /Users/cunzili/Desktop/lzc
npm install wx-server-sdk --save-dev
node scripts/upload-assets.js
```

脚本会：
1. 自动上传 `assets/backgrounds/` 下的所有图片
2. 生成 `frontend/data/assetConfig.json` 配置文件
3. 输出每个文件的云存储 `fileID`

**步骤 3：在代码中使用**

```javascript
// pages/result/index.js
const assetConfig = require("../../data/assetConfig.json");

// 加载背景图
const bgFileID = assetConfig['papercut_bg']; // 根据你的文件名
const bgImg = await this.loadImage(canvas, bgFileID);
ctx.drawImage(bgImg, 0, 0, width, height);
```

---

### 方案 B：随包发布（小文件适用）

如果素材很小（< 200KB），可以直接放在项目里：

```
frontend/
  assets/
    backgrounds/
      papercut_bg.png
      chinese_bg.png
```

使用相对路径加载：

```javascript
const bgImg = await this.loadImage(canvas, '/assets/backgrounds/papercut_bg.png');
```

**缺点**：无法热更新，每次修改需要重新发版。

---

## 四、免费素材推荐网站

### 春节主题素材

| 网站 | 特点 | 链接 |
|-----|------|------|
| **觅元素** | 免抠 PNG、春节专题 | https://www.51yuansu.com |
| **千图网（免费区）** | 海报模板、装饰元素 | https://www.58pic.com/free/ |
| **Freepik** | 高质量矢量图 | https://www.freepik.com |
| **千库网** | 春节边框、福字等 | https://588ku.com |

### 搜索关键词
- 春节背景 / 新年背景 / Chinese New Year Background
- 剪纸 / 福字 / 灯笼 / 祥云
- 红色喜庆背景 / 国潮风 / 新中式

### 下载建议
- 格式：PNG（透明背景）或 JPG（不透明）
- 分辨率：≥ 1080px 宽度
- 版权：选择"商用免费"或购买授权

---

## 五、当前已有的装饰效果

打开小程序 → 选择不同模板 → 查看效果：

### papercut_01（国潮剪纸）
- ✅ 四角剪纸花纹（金色）
- ✅ 顶部福字

### chinese_01（新中式）
- ✅ 祥云装饰
- ✅ 底部灯笼

### pixel_01（像素喜庆）
- ✅ 烟花效果
- ✅ 金色边框

**如果你觉得效果不够，可以：**
1. 调整 `decorations.js` 中的参数（颜色、大小、位置）
2. 或上传真实素材图替换背景

---

## 六、FAQ

**Q1：我不会设计，去哪里找现成的海报模板？**  
A：可以去 **Canva**（可画）或 **稿定设计** 下载春节海报模板，导出 PNG 后上传到云存储。

**Q2：云存储有容量限制吗？**  
A：免费版有 5GB，足够存几百张图片。

**Q3：能不能直接用 URL 外链？**  
A：可以，但建议用云存储（更稳定、有 CDN）。如果用外链，确保 URL 支持 HTTPS。

---

## 七、下一步建议

当前方案（代码生成装饰）已经可以正常使用。  
如果你想提升视觉效果：

**优先级 1**：调整现有装饰的颜色/大小  
→ 修改 `decorations.js`

**优先级 2**：添加 3-5 张背景图  
→ 用上传脚本 `upload-assets.js`

**优先级 3**：接入专业设计  
→ 找设计师定制模板

---

**需要我继续完善什么功能，随时告诉我！** 🚀

