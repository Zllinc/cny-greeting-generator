# 春节拜年内容工厂（微信小程序）- MVP

本仓库用于落地一个春节期间的微信小程序 MVP：以"场景入口（发朋友圈/发家族群/发给长辈）"为主入口，用户选择对象语气、上传照片（可选）、选择国风模板，一键生成「AI 拜年图片 + 拜年文案」结果包。

---

## 📚 完整文档索引

**👉 [查看完整文档索引 (DOCS-INDEX.md)](DOCS-INDEX.md) 👈**

所有文档已分类整理，包括：
- 📋 产品文档（PRD、信息架构、指标）
- 🔧 技术文档（架构、AI 集成、资源管理）
- 📘 使用指南（部署、配置、运行）
- 🔍 问题排查（常见错误及解决方案）

---

## 🚀 快速开始

### 1️⃣ 新手入门（3 步）
1. 阅读 [MVP-PRD.md](docs/prd/MVP-PRD.md) - 了解产品定位
2. 阅读 [How-to-Run.md](docs/tech/How-to-Run.md) ⭐ - 运行项目
3. 阅读 [TONGYI-QUICK-START.md](docs/guides/TONGYI-QUICK-START.md) 🎆 - 配置 AI

### 2️⃣ 遇到问题？
直接查看 [问题排查文档](DOCS-INDEX.md#问题排查)，包括：
- URL 错误修复
- 云函数超时
- AI 生图质量问题
- 部署相关问题
- `docs/tech/Assets-Guide.md` 📁 **素材管理指南**
- `docs/tech/Design-Improvements.md` ✨ **海报设计改进说明**
- `TIMEOUT-FIX.md` ⏰ **云函数超时问题修复**

## 快速开始（运行）

### 第一步：安装微信开发者工具

- 如果未安装，访问：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
- 下载并安装"微信开发者工具"（稳定版）

### 第二步：导入项目

1. 打开"微信开发者工具"
2. 点击左侧"+"号 或 选择"导入项目"
3. 填写信息：
   - **项目目录**：选择 `/Users/cunzili/Desktop/lzc/frontend`
   - **AppID**：使用你的 AppID（已配置：`wx8f3bad2b655e9824`）
   - **项目名称**：春节拜年内容工厂
4. 点击"导入"

### 第三步：开通云开发与部署云函数

1. 在开发者工具中，点击顶部"云开发"按钮
2. 确认云环境 ID 为：`cloud1-9ge3zxvo98f0919b`
3. **上传必需云函数**（右键 → "上传并部署：云端安装依赖"）：
   - ✅ `getCopyTemplates` - 文案模板
   - ✅ `getTemplateList` - 海报模板列表
   - ⚪ `generateCopyAI` - AI 文案（可选，需配置 DeepSeek API）
   - ⚪ `generateNewYearImage` - AI 拜年图片生成（可选，需配置通义万相 API）

### 第四步：构建 npm 组件（使用 TDesign UI）

1. 在开发者工具顶部菜单点击"工具 → 构建 npm"
2. 等待构建完成（约 10 秒）

### 第五步：编译运行

1. 点击顶部"编译"按钮
2. 在模拟器中查看效果
3. 或点击"预览"生成二维码，手机扫码真机调试

---

## 当前功能特性

### ✅ 已实现
- 📱 三大场景入口（朋友圈/家族群/发给长辈）
- 🎯 四类对象选择（爷爷奶奶/叔叔阿姨/老师领导/对象父母）
- 📸 照片上传（可选，无照片只生成文案）
- 🎨 三种模板风格（国潮剪纸/新中式/像素喜庆）
- 🖼️ Canvas 海报生成（含代码生成的装饰元素）
- 🎭 头像挂件生成（圆形/方形可选）
- ✍️ 拜年文案生成（本地模板 + 云模板 + AI 可选）
- 🎨 **AI 海报设计**（AI 生成配色方案和装饰元素）
- 🎆 **AI 拜年图片生成**（通义万相图生图，用户上传照片 → AI 生成拜年场景）⭐ 最新
- 💾 保存到相册 + 分享功能
- 📊 埋点与数据分析（基础漏斗）
- ☁️ 微信云开发集成（云函数 + 云存储）
- 🚫 防抖保护（3 秒内不允许重复点击）

### 🎨 装饰元素（代码生成，无需外部素材）
- 福字、灯笼、祥云、剪纸花纹、烟花、金色边框等
- 见 `frontend/utils/decorations.js`

### 🚀 可扩展功能
- ✅ AI 文案（已支持 DeepSeek API）
- ✅ AI 拜年图片生成（已支持通义万相 API）
- 云存储背景图（见 `docs/tech/Assets-Guide.md`）
- 更多模板风格
- 语音 TTS（V1.1+）

---

## 技术栈

### 小程序端
- 原生微信小程序（WXML/WXSS/JS）
- TDesign 组件库
- Canvas 2D（海报/头像生成）
- 微信云开发（云函数 + 云存储）

### 工具链
- ESLint + Prettier
- miniprogram-ci（可选）

---

## 云函数说明

| 云函数 | 作用 | 状态 |
|-------|------|------|
| `getCopyTemplates` | 获取文案模板 | ✅ 必需 |
| `getTemplateList` | 获取海报模板列表 | ✅ 必需 |
| `generateCopyAI` | AI 生成文案 | ⚪ 可选（需配置 API） |
| `generatePosterDesign` | AI 生成海报设计方案 | ⚪ 可选（需配置 API）⭐ 新增 |

**部署方式**：右键云函数文件夹 → "上传并部署：云端安装依赖"

**AI 云函数说明**：
- `generateCopyAI` 和 `generatePosterDesign` 需要配置环境变量（`AI_API_URL` 和 `AI_API_KEY`）
- 未配置时会自动降级到模板或默认设计，不影响使用
- 详见 `AI-POSTER-GENERATION.md`

---

## 常见问题

### 1. 云函数看不到？
需要先在云开发控制台确认环境，然后上传部署（见上方"第三步"）。

### 2. 海报生成失败？
检查是否上传了照片。如果不想上传照片，可以只生成文案（已支持）。

### 3. AI 生成超时（3 秒报错）？
云函数默认超时时间是 3 秒，需要改为 20 秒。详见 `TIMEOUT-FIX.md` ⏰

### 4. 如何添加真实背景图？
见 `docs/tech/Assets-Guide.md`，提供了批量上传脚本。

### 5. 如何启用 AI 文案和海报设计？
部署 `generateCopyAI` 和 `generatePosterDesign` 后，在云函数环境变量中配置 `AI_API_URL` 和 `AI_API_KEY`。详细步骤见 `AI-POSTER-GENERATION.md`。

### 6. AI 生成的海报为什么是默认样式？
检查：① AI 开关是否打开；② 云函数环境变量是否配置；③ 超时时间是否设置为 20 秒。详见 `AI-POSTER-GENERATION.md`。

---

详细文档见：`docs/tech/How-to-Run.md` 🚀
