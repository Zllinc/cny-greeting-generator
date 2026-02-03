# 切换到 qwen-image-edit-max 模型

## 📅 修改时间
2026-01-26

## 🎯 修改原因
用户在通义官网测试时发现，使用正确的模型可以成功改变主体动作，生成符合预期的拜年图片。经分析发现：

### ❌ 之前用错的模型
- **模型名称**：`wanx-v1`（通义万相）
- **API 端点**：`/api/v1/services/aigc/text2image/image-synthesis`
- **能力**：风格迁移、背景重绘
- **限制**：**不支持改变主体动作**

### ✅ 官方文档明确支持的模型
- **模型名称**：`qwen-image-edit-max`（通义千问图像编辑）
- **API 端点**：`/api/v1/services/aigc/multimodal-generation/generation`
- **能力**：官方文档明确写道：
  > "可精确修改图内文字、增删或移动物体、**改变主体动作**、迁移图片风格及增强画面细节"
- **支持**：✅ **明确支持改变主体动作！**

## 📝 修改内容

### 1. 云函数 `generateNewYearImage/index.js`
- ✅ API 端点从 `/text2image/image-synthesis` 改为 `/multimodal-generation/generation`
- ✅ 模型名称从 `wanx-v1` 改为 `qwen-image-edit-max`
- ✅ 请求格式从 `input.ref_img` + `parameters.ref_mode` 改为 `messages` 数组格式：
  ```javascript
  {
    model: "qwen-image-edit-max",
    input: {
      messages: [
        {
          role: "user",
          content: [
            { image: imageUrl },
            { text: prompt }
          ]
        }
      ]
    },
    parameters: {
      n: 1,
      negative_prompt: "...",
      prompt_extend: true,
      watermark: false,
      size: "1024*1024"
    }
  }
  ```
- ✅ 响应格式从 `output.results[0].url` 改为 `output.choices[0].message.content[0].image`
- ✅ 移除异步轮询逻辑（`qwen-image-edit-max` 是同步接口）

### 2. 前端页面 `flow/index.wxml`
- ✅ 移除 "Step 5：动作优先" 开关（新模型原生支持动作编辑，不需要此参数）

### 3. 前端逻辑 `flow/index.js`
- ✅ 移除 `actionPriority` 数据字段
- ✅ 移除 `toggleActionPriority` 方法
- ✅ 从 `goResult` 方法中移除 `actionPriority` 参数传递

### 4. 结果页面 `result/index.js`
- ✅ 移除 `actionPriority` 数据字段
- ✅ 从 `onLoad` 方法中移除 `actionPriority` 参数接收
- ✅ 从 `generateAIPoster` 方法中移除 `actionPriority` 参数传递

## 🚀 部署步骤

### 1️⃣ 重新部署云函数（必须）
```
在微信开发者工具中：
frontend/cloudfunctions/generateNewYearImage
右键 → 上传并部署：云端安装依赖
```

### 2️⃣ 编译小程序（必须）
点击"编译"按钮，重新编译前端代码

### 3️⃣ 清除缓存（推荐）
点击"清除缓存" → "清除所有缓存"

## ✅ 预期效果
- ✅ AI 能够改变主体的动作（双手抱拳拱手、捧礼盒、拎礼品等）
- ✅ 保持主体的脸部特征、发型和体型不变
- ✅ 生成写实风格的拜年场景图片
- ✅ 用户界面更简洁（移除了"动作优先"开关）

## 📚 相关文档
- [通义千问图像编辑官方文档](https://help.aliyun.com/zh/model-studio/developer-reference/qwen-image-edit-api)
- 模型能力对比：
  | 能力 | wanx-v1 | qwen-image-edit-max |
  |------|---------|---------------------|
  | 改变主体动作 | ❌ | ✅ |
  | 修改图内文字 | ❌ | ✅ |
  | 增删物体 | ❌ | ✅ |
  | 风格迁移 | ✅ | ✅ |
  | 背景重绘 | ✅ | ✅ |

## ⚠️ 注意事项
- API Key 保持不变（同一个百炼账号）
- 云函数环境变量 `DASHSCOPE_API_KEY` 无需修改
- 计费方式可能不同，请关注成本变化

