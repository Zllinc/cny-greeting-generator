# 🎨 AI 海报生成功能

## 📋 功能概述

本功能实现了 **AI 动态生成海报视觉方案**，让每次生成的海报都有不同的风格和装饰。

### 核心特性

1. **AI 设计方案生成**
   - 根据场景（朋友圈/家族群/私信）和对象（爷爷奶奶/叔叔阿姨等）
   - AI 生成配色方案、装饰元素、视觉风格
   - 每次生成都不同，避免千篇一律

2. **文案与视觉联动**
   - 将生成的拜年文案作为设计参考
   - AI 根据文案内容调整海报风格
   - 确保视觉和文字相互呼应

3. **Canvas 动态渲染**
   - 前端根据 AI 返回的设计指令绘制海报
   - 使用渐变、装饰元素、文字等
   - 无需预设图片素材，纯代码生成

---

## 🏗️ 技术架构

### 新增文件

```
frontend/
├── cloudfunctions/
│   └── generatePosterDesign/    ← 新增云函数
│       ├── index.js             - AI 生成设计方案
│       ├── package.json
│       └── config.json          - 超时 20 秒
└── utils/
    └── aiPosterRenderer.js      ← 新增渲染器
        - drawBackground()       - 绘制背景
        - drawDecorations()      - 绘制装饰元素
        - drawTextWithWrap()     - 自动换行文字
```

### 数据流程

```
用户点击"一键生成"
    ↓
加载文案（AI 或模板）
    ↓
调用 generatePosterDesign 云函数
    - 输入：scene, target, templateId, copyText
    - AI 生成设计方案
    - 输出：{ background, decorations, textColor, accentColor }
    ↓
Canvas 根据设计方案绘制海报
    1. 绘制背景（渐变/纯色）
    2. 绘制装饰元素（福字/祥云/灯笼等）
    3. 绘制标题
    4. 绘制照片
    5. 绘制文案卡片
    ↓
生成海报图片
```

---

## 🎨 AI 设计方案格式

### 输入（发送给 AI）

```javascript
{
  scene: "moments",           // 场景：朋友圈/家族群/私信
  target: "grandparents",     // 对象：爷爷奶奶/叔叔阿姨等
  templateId: "papercut_01",  // 风格模板：国潮剪纸/新中式/像素喜庆
  copyText: "爷爷奶奶，新年快乐...",  // 生成的文案（可选）
  timestamp: 1769355123456    // 时间戳，确保每次不同
}
```

### 输出（AI 返回）

```json
{
  "success": true,
  "design": {
    "name": "新春福满堂",
    "background": {
      "type": "gradient",
      "colors": ["#C41E3A", "#8B0000"],
      "direction": "vertical"
    },
    "decorations": ["福字", "剪纸花纹", "金色边框"],
    "textColor": "#FFD700",
    "accentColor": "#FF4500",
    "description": "红色渐变背景，金色福字居中，四角剪纸装饰"
  }
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `background.type` | string | 背景类型：`gradient`（渐变）或 `solid`（纯色） |
| `background.colors` | array | 颜色列表，至少2个（渐变）或1个（纯色） |
| `background.direction` | string | 渐变方向：`vertical`（垂直）、`horizontal`（水平）、`radial`（径向） |
| `decorations` | array | 装饰元素列表，如 `["福字", "祥云", "灯笼"]` |
| `textColor` | string | 主文字颜色（标题、文案） |
| `accentColor` | string | 强调色（装饰元素、边框） |
| `description` | string | 整体设计描述（50字以内） |

---

## 🎭 支持的装饰元素

### 当前实现

| 装饰元素 | 关键词 | 效果描述 |
|---------|--------|---------|
| 福字 | `福`、`福字` | 金色福字，居中上方，带阴影 |
| 剪纸花纹 | `剪纸`、`花纹` | 四角半透明剪纸装饰 |
| 祥云 | `祥云`、`云` | 飘逸的白色半透明云朵 |
| 灯笼 | `灯笼` | 底部橙红色灯笼，带金色穗子 |
| 烟花 | `烟花`、`像素` | 随机分布的像素烟花 |
| 边框 | `边框`、`框` | 金色粗边框，8px线宽 |
| 飘带 | `飘带`、`丝带` | 两侧曲线飘带 |
| 几何装饰 | `几何`、`方块` | 随机几何形状（圆形、方形） |

### 扩展方式

在 `frontend/utils/aiPosterRenderer.js` 的 `drawDecorations()` 函数中添加：

```javascript
// 新增：绘制鞭炮
if (lowerDecoration.includes("鞭炮")) {
  drawFirecrackers(ctx, width, height, accentColor);
}
```

然后实现 `drawFirecrackers()` 函数。

---

## 🚀 部署步骤

### 1. 部署云函数

```bash
# 在微信开发者工具中
右键 cloudfunctions/generatePosterDesign/ 
→ "上传并部署：云端安装依赖"
```

**注意**：
- 超时时间已设置为 20 秒（`config.json`）
- 环境变量使用与 `generateCopyAI` 相同的配置（`AI_API_URL` 和 `AI_API_KEY`）

### 2. 测试功能

1. 在小程序中，进入 Flow 页面
2. **打开"AI 生成文案"开关** ⭐ 关键
3. 上传一张照片
4. 点击"一键生成"
5. 等待 10-20 秒（生成文案 + 设计方案 + 绘制海报）
6. 查看结果：
   - 文案应该是 AI 生成
   - 海报背景和装饰应该是 AI 设计的

### 3. 查看云函数日志

**成功的日志应该包含**：

```
🎨 [generatePosterDesign] 云函数启动
📝 [generatePosterDesign] 输入参数：{scene, target, templateId, copyText}
🔑 [generatePosterDesign] API Key 配置: 已配置
📤 [generatePosterDesign] 准备调用 DeepSeek API...
📥 [generatePosterDesign] API 响应：{...}
✅ [generatePosterDesign] 解析成功
🎉 [generatePosterDesign] AI 设计成功！
```

**返回结果**：

```json
{
  "success": true,
  "design": {
    "name": "...",
    "background": {...},
    "decorations": [...],
    "textColor": "#FFD700",
    "accentColor": "#FF4500"
  }
}
```

---

## 🎯 使用场景

### 场景 1：AI 开启（推荐）

**特点**：
- ✅ 文案由 AI 生成（多样、个性）
- ✅ 海报设计由 AI 生成（每次不同）
- ✅ 视觉和文字相互呼应

**效果**：
- 第1次：红金渐变 + 福字 + 剪纸花纹
- 第2次：深红径向渐变 + 祥云 + 灯笼
- 第3次：橙红水平渐变 + 烟花 + 金色边框

### 场景 2：AI 关闭（默认）

**特点**：
- ❌ 文案使用模板（固定）
- ❌ 海报使用默认设计（固定）
- ✅ 速度快，成本低

**效果**：
- 固定的红色渐变背景
- 使用原有的 `applyDecorations()` 装饰系统
- 与之前版本保持一致

---

## 📊 对比分析

### 方案对比

| 项目 | AI 生成方案（当前） | 真实图片生成 | 固定模板 |
|------|-------------------|-------------|---------|
| 视觉多样性 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐ |
| 生成速度 | 10-15 秒 | 30-60 秒 | 2-3 秒 |
| 成本（单次） | ¥0.0005 | ¥0.3-0.8 | ¥0 |
| 用户体验 | 良好 | 最佳 | 一般 |
| 实现难度 | 中 | 高 | 低 |

### 优化方向

**短期（当前版本）**：
1. ✅ AI 生成设计指令
2. ✅ Canvas 代码绘制
3. ✅ 成本低、速度快

**中期（V1.1）**：
1. 增加更多装饰元素（生肖、吉祥物等）
2. 支持更多配色方案（新中式、赛博朋克等）
3. 用户可以手动调整设计方案（颜色选择、装饰选择）

**长期（V2.0）**：
1. 接入真实的图片生成 API（DALL-E 3、Midjourney、文心一格）
2. 用户可以上传参考图
3. AI 直接生成完整的海报图片（包含照片和文字）

---

## 🔧 配置说明

### 环境变量

**与 `generateCopyAI` 共用**：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `AI_API_URL` | `https://api.deepseek.com/chat/completions` | DeepSeek API 地址 |
| `AI_API_KEY` | `sk-xxxxxxxx` | 你的 API Key |

### 超时时间

```json
{
  "timeout": 20
}
```

**说明**：
- 生成设计方案通常需要 5-10 秒
- 设置 20 秒确保不会超时

### 提示词优化

在 `generatePosterDesign/index.js` 中，可以调整提示词：

```javascript
const prompt = `你是一位专业的海报设计师...

**设计原则**：
- 配色要符合春节氛围（红色系、金色系为主）
- 装饰元素要有创意，避免老套  ← 可以修改
- 适合 ${sceneName} 场景发送给 ${targetName}
- 考虑文案的可读性，背景不要太花哨
- 每次生成要有不同的创意
- 可以参考中国传统美学：对称、和谐、喜庆  ← 可以添加`;
```

---

## 🚨 常见问题

### Q1: AI 设计失败，海报是默认样式？

**可能原因**：
1. 环境变量未配置
2. API 调用超时
3. AI 返回格式不符合预期

**解决**：
1. 检查云函数环境变量（见上方"配置说明"）
2. 查看云函数日志，确认错误原因
3. 如果 AI 返回格式错误，云函数会自动降级到默认设计

### Q2: 海报装饰元素太少/太单调？

**原因**：
- AI 生成的装饰元素列表较短
- 或者关键词不匹配，渲染器无法识别

**解决**：
1. 在提示词中明确要求："至少包含 3-5 种装饰元素"
2. 扩展 `aiPosterRenderer.js` 中的装饰元素支持
3. 调高 `temperature` 参数（当前 0.9），增加创造性

### Q3: 海报配色不好看？

**原因**：
- AI 生成的颜色组合不够协调
- 或者与传统春节配色差异较大

**解决**：
1. 在提示词中限制颜色范围：
   ```javascript
   "配色必须从以下范围选择：#C41E3A, #8B0000, #DC143C, #FF4500, #FFD700, #FF6347"
   ```
2. 或者设置备用配色方案，AI 失败时使用

### Q4: 生成速度太慢？

**当前速度**：
- 文案生成：5-10 秒
- 设计方案生成：5-10 秒
- **总计：10-20 秒**

**优化方案**：
1. **并行调用**（V1.1）：
   - 同时调用 `generateCopyAI` 和 `generatePosterDesign`
   - 两者互不依赖，可以并行
   - 总时间缩短到 5-10 秒

2. **缓存设计方案**（V1.2）：
   - 相同场景和模板的设计方案缓存到云数据库
   - 首次生成慢，后续直接使用缓存

3. **前端预加载**（V1.3）：
   - 在用户选择模板时，后台预先生成设计方案
   - 点击"一键生成"时直接使用

---

## 📖 相关文档

- [AI-CONFIG-AND-DEBOUNCE.md](./AI-CONFIG-AND-DEBOUNCE.md) - AI 配置 + 防抖功能
- [DeepSeek-API-Config.md](./docs/tech/DeepSeek-API-Config.md) - DeepSeek API 详细配置
- [TIMEOUT-FIX.md](./TIMEOUT-FIX.md) - 云函数超时问题修复
- [Design-Improvements.md](./docs/tech/Design-Improvements.md) - 海报设计改进说明

---

**最后更新**：2026-01-25  
**功能状态**：✅ 已实现（待测试）  
**下一步**：部署云函数 → 测试效果 → 收集反馈

