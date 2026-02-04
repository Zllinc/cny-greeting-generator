# 生肖元素解耦指南 🔧

本文档说明如何快速切换生肖主题（如从马年切换到羊年）。

---

## 🎯 设计理念

**核心思想**：将所有生肖相关的元素（文案、图标、祝福语、AI 提示词等）集中到一个配置文件中，其他文件从配置文件读取。

**优势**：
- ✅ 明年换生肖时，只需修改 **1 个配置文件**
- ✅ 避免在多个文件中搜索替换"马年"、"马到成功"等关键词
- ✅ 降低遗漏风险，提高维护效率
- ✅ 支持快速 A/B 测试不同生肖主题

---

## 📁 核心文件

### 配置文件（唯一需要修改的文件）
```
frontend/config/zodiac.js
```

这个文件包含：
- 生肖名称（马、羊、猴等）
- 生肖祝福语词库（马到成功、羊年吉祥等）
- Loading 动画配置
- AI 提示词模板
- 界面文案模板
- 兜底文案模板

---

## 🔄 如何切换生肖（以马年 → 羊年为例）

### 步骤 1：修改配置文件

打开 `frontend/config/zodiac.js`，修改以下字段：

```javascript
const ZODIAC_CONFIG = {
  // ========== 基础信息 ==========
  name: "羊", // 改为：羊
  nameEn: "Goat", // 改为：Goat
  year: 2026, // 改为：2026
  emoji: "🐑", // 改为：🐑

  // ========== 祝福语词库 ==========
  blessings: [
    "羊年大吉",      // 替换马年祝福语
    "喜气洋洋",
    "三羊开泰",
    "洋洋得意",
    "扬眉吐气",
    "羊年吉祥",
    "如意吉羊",
    "羊光普照",
    "羊羊如意",
    "美羊羊"
  ],

  // ========== 视觉元素 ==========
  visual: {
    primaryColor: "#d81e06", // 可选：改为羊年主题色
    accentColor: "#ffd700",

    loading: {
      icon: "...", // 改为羊的 SVG（如果有）
      text: "羊羊如意生成中..." // 改为羊年 Loading 文案
    }
  },

  // ========== AI 提示词配置 ==========
  aiPrompts: {
    imageGeneration: {
      zodiacElements: `{zodiac}年元素：小{zodiac}剪纸贴纸、{zodiac}角装饰、金色小{zodiac}挂饰、"{blessing}"书法字`,
      // 注意：这里会自动替换为"羊年元素：小羊剪纸贴纸、羊角装饰..."
      atmosphereElements: `可以在画面角落或适当位置添加小标签/书法字，写上"{zodiac}年大吉"、"{blessing}"、"三羊开泰"等祝福语`,
      negativePrompt: "{zodiac}年元素过多、过度装饰"
    }
  },

  // 其他字段保持不变，会自动使用新的生肖名称和祝福语
};
```

### 步骤 2：更新 Loading 动画图标（可选）

如果您有羊的 SVG 图标，可以替换 `visual.loading.icon` 字段：

```javascript
loading: {
  icon: "data:image/svg+xml;utf8,<svg>...羊的 SVG 代码...</svg>",
  text: "羊羊如意生成中..."
}
```

如果没有，可以暂时保留马的图标，或使用 emoji：

```javascript
loading: {
  icon: "🐑", // 直接使用 emoji
  text: "羊羊如意生成中..."
}
```

### 步骤 3：重新部署云函数

修改配置文件后，需要重新部署以下云函数：

1. **generateCopyAI**（AI 文案生成）
   - 右键 `cloudfunctions/generateCopyAI`
   - 选择"上传并部署：云端安装依赖"

2. **generateNewYearImage**（AI 图片生成）
   - 右键 `cloudfunctions/generateNewYearImage`
   - 选择"上传并部署：云端安装依赖"

### 步骤 4：测试

1. 重启微信开发者工具
2. 检查以下位置是否已更新为羊年：
   - 导航栏标题："羊年拜年内容工厂 🐑"
   - 首页 Hero 区域："羊年限定"
   - Loading 动画："羊羊如意生成中..."
   - AI 生成的文案：包含"羊年大吉"、"三羊开泰"等祝福语
   - AI 生成的图片：背景有羊年装饰元素

---

## 📋 配置文件字段说明

### 基础信息
| 字段 | 说明 | 示例 |
|------|------|------|
| `name` | 生肖名称（中文） | "马"、"羊"、"猴" |
| `nameEn` | 生肖名称（英文） | "Horse"、"Goat"、"Monkey" |
| `year` | 年份 | 2025、2026、2027 |
| `emoji` | 生肖 emoji | "🐴"、"🐑"、"🐵" |

### 祝福语词库
| 字段 | 说明 | 示例 |
|------|------|------|
| `blessings` | 生肖祝福语数组 | ["马到成功", "一马当先", ...] |

**建议**：每个生肖准备 8-12 个祝福语，涵盖：
- 生肖名称直接相关（如"马到成功"、"三羊开泰"）
- 谐音梗（如"喜气洋洋"、"羊羊得意"）
- 传统祝福语（如"龙马精神"、"扬眉吐气"）

### 视觉元素
| 字段 | 说明 | 示例 |
|------|------|------|
| `visual.loading.icon` | Loading 动画图标（SVG 或 emoji） | SVG data URI 或 "🐑" |
| `visual.loading.text` | Loading 文案 | "羊羊如意生成中..." |

### AI 提示词配置
| 字段 | 说明 | 占位符 |
|------|------|--------|
| `aiPrompts.copyGeneration.zodiacRequirement` | 文案生成要求 | `{zodiac}`、`{blessings}` |
| `aiPrompts.imageGeneration.zodiacElements` | 图片装饰元素 | `{zodiac}`、`{blessing}` |
| `aiPrompts.imageGeneration.atmosphereElements` | 氛围元素 | `{zodiac}`、`{blessing}` |

**占位符说明**：
- `{zodiac}` → 自动替换为 `name` 字段（如"马"、"羊"）
- `{blessing}` → 自动替换为随机祝福语（如"马到成功"）
- `{blessings}` → 自动替换为所有祝福语（逗号分隔）

---

## 🔍 自动读取配置的文件列表

以下文件会自动从 `config/zodiac.js` 读取配置，**无需手动修改**：

### 前端页面
1. `frontend/app.js` - 导航栏标题
2. `frontend/pages/home/index.js` - 首页 Hero 文案
3. `frontend/pages/home/index.wxml` - 首页 Hero 显示
4. `frontend/pages/result/index.js` - Loading 文案、分享标题
5. `frontend/pages/result/index.wxml` - Loading 显示

### 数据/文案
6. `frontend/data/copyBank.js` - 本地文案库（36 条文案）

### 云函数
7. `frontend/cloudfunctions/generateCopyAI/index.js` - AI 文案生成
8. `frontend/cloudfunctions/generateNewYearImage/index.js` - AI 图片生成

---

## 🎨 生肖祝福语参考

### 马年（2025）
- 马到成功、一马当先、万马奔腾、龙马精神、快马加鞭
- 马年大吉、马年吉祥、一马平川、马到功成、马力全开、马不停蹄

### 羊年（2026）
- 羊年大吉、喜气洋洋、三羊开泰、洋洋得意、扬眉吐气
- 羊年吉祥、如意吉羊、羊光普照、羊羊如意、美羊羊

### 猴年（2027）
- 猴年大吉、猴年吉祥、灵猴献瑞、金猴闹春、猴腾虎跃
- 猴年如意、猴年快乐、猴年行大运、猴年步步高

### 鸡年（2028）
- 鸡年大吉、金鸡报晓、闻鸡起舞、鸡鸣报春、鸡年吉祥
- 鸡年如意、鸡年快乐、鸡年大展宏图

### 狗年（2029）
- 狗年大吉、狗年旺旺、旺旺大吉、狗年吉祥、狗年如意
- 狗年快乐、狗年行大运、狗年步步高

### 猪年（2030）
- 猪年大吉、猪年吉祥、猪年如意、猪年快乐、猪年行大运
- 猪年福满、金猪纳福、猪年大发

---

## 🛠️ 工具函数说明

配置文件提供了以下工具函数，供其他文件调用：

### 1. `getRandomBlessing()`
**功能**：获取随机祝福语  
**返回**：字符串（如"马到成功"）  
**用途**：动态生成文案时使用

### 2. `getAllBlessings()`
**功能**：获取所有祝福语（逗号分隔）  
**返回**：字符串（如"马到成功、一马当先、万马奔腾..."）  
**用途**：AI 提示词中列举所有祝福语

### 3. `getAICopyPrompt()`
**功能**：获取 AI 文案生成提示词  
**返回**：对象 `{ zodiacRequirement, yearContext, creativeTip }`  
**用途**：云函数 `generateCopyAI` 中构建提示词

### 4. `getAIImagePrompt()`
**功能**：获取 AI 图片生成提示词  
**返回**：对象 `{ zodiacElements, atmosphereElements, negativePrompt }`  
**用途**：云函数 `generateNewYearImage` 中构建提示词

### 5. `getFallbackCopies()`
**功能**：获取兜底文案（AI 失败时使用）  
**返回**：数组 `[{ id, style, text }, ...]`  
**用途**：云函数 `generateCopyAI` 中作为 FALLBACK

### 6. `getUIText(key)`
**功能**：获取界面文案  
**参数**：`key` - 文案 key（如 "appTitle"、"heroTitle"）  
**返回**：字符串  
**用途**：前端页面中显示界面文案

---

## 🚨 注意事项

### 1. 祝福语数量
建议每个生肖准备 **8-12 个祝福语**，确保 AI 生成的文案有足够的多样性。

### 2. Loading 动画图标
如果没有新生肖的 SVG 图标，可以：
- 使用 emoji（如 `"🐑"`）
- 保留原有图标（如马的图标）
- 从推荐的图片素材网站下载（见 `IMAGE-RESOURCES.md`）

### 3. 云函数部署
修改配置文件后，**必须重新部署云函数**，否则云端仍使用旧配置。

### 4. 缓存清理
如果修改后前端未生效，尝试：
- 重启微信开发者工具
- 清除缓存（开发者工具 → 清除缓存 → 清除数据缓存）
- 重新编译

### 5. 测试覆盖
切换生肖后，务必测试以下功能：
- [ ] 导航栏标题是否更新
- [ ] 首页 Hero 区域是否更新
- [ ] Loading 动画文案是否更新
- [ ] AI 生成的文案是否包含新生肖祝福语
- [ ] AI 生成的图片是否有新生肖装饰元素
- [ ] 分享卡片标题是否更新

---

## 📝 切换检查清单

使用以下清单确保切换完整：

### 配置文件修改
- [ ] `name` - 生肖名称（中文）
- [ ] `nameEn` - 生肖名称（英文）
- [ ] `year` - 年份
- [ ] `emoji` - 生肖 emoji
- [ ] `blessings` - 祝福语词库（8-12 个）
- [ ] `visual.loading.icon` - Loading 图标（可选）
- [ ] `visual.loading.text` - Loading 文案

### 云函数部署
- [ ] `generateCopyAI` - 已重新部署
- [ ] `generateNewYearImage` - 已重新部署

### 功能测试
- [ ] 导航栏标题
- [ ] 首页 Hero 区域
- [ ] Loading 动画
- [ ] AI 文案生成
- [ ] AI 图片生成
- [ ] 分享卡片

---

## 🎉 总结

通过生肖元素解耦，您可以：
- ✅ **5 分钟内**完成生肖切换（只需修改 1 个配置文件）
- ✅ **零遗漏**（所有生肖相关元素都从配置文件读取）
- ✅ **易维护**（集中管理，避免多文件搜索替换）
- ✅ **可扩展**（轻松添加新的祝福语、装饰元素等）

---

**最后更新时间**：2026-02-01  
**当前生肖**：马年（2025）  
**下一个生肖**：羊年（2026）  
**配置文件位置**：`frontend/config/zodiac.js`


