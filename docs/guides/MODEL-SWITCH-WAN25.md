# 切换到 wan2.5-i2i-preview 模型（性价比优选）

## 📅 修改时间
2026-01-26

## 🎯 切换原因
在 qwen-image-edit-max 和通义万相系列中选择性价比最优的模型。

### 对比分析

| 模型 | 价格 | 免费额度 | 主要能力 | 性价比 |
|------|------|---------|---------|--------|
| qwen-image-edit-max | 未知（高） | 少 | 改变动作、修改文字、增删物体 | ⭐⭐⭐ |
| **wan2.5-i2i-preview** | **0.20元/张** | **50张** | **基于主体一致性的图像编辑、多图融合** | **⭐⭐⭐⭐⭐** |
| wanx2.1-imageedit | 0.14元/张 | 500张 | 风格化、指令编辑（不确定是否改动作） | ⭐⭐⭐⭐ |

### ✅ 选择 wan2.5-i2i-preview 的理由
1. ✅ **明确支持"主体一致性编辑"** - 官方示例展示可改变服装细节
2. ✅ **价格合理** - 0.20元/张，比 max 模型便宜很多
3. ✅ **足够的免费额度** - 50张免费额度足够测试
4. ✅ **功能匹配** - 单图编辑和多图融合正好满足需求

## 📝 修改内容

### 云函数 `generateNewYearImage/index.js`
- ✅ 模型名称：`qwen-image-edit-max` → `wan2.5-i2i-preview`
- ✅ 函数名称：`callQwenImageEditAPI` → `callWanx25ImageEditAPI`
- ✅ 日志输出：更新为通义万相2.5相关描述
- ✅ 注释：更新模型说明和文档链接
- ⚠️ API 端点保持不变（仍使用 `/multimodal-generation/generation`）
- ⚠️ 请求格式保持不变（仍使用 messages 数组格式）

### 请求格式（与 qwen-image-edit-max 相同）
```javascript
{
  model: "wan2.5-i2i-preview",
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

## 💰 成本分析

### 免费阶段（前50张）
- 成本：**0元**
- 可测试次数：50次
- 有效期：90天

### 付费阶段
- 单价：**0.20元/张**
- 预估成本：
  - 100张 = 20元
  - 500张 = 100元
  - 1000张 = 200元

## 🚀 部署步骤

### 1️⃣ 重新部署云函数（必须！）
```
在微信开发者工具中：
frontend/cloudfunctions/generateNewYearImage
右键 → 上传并部署：云端安装依赖
```

### 2️⃣ 编译并测试
1. 点击"编译"
2. 清除缓存
3. 上传照片，点击"一键生成"
4. 观察生成效果

## ✅ 预期效果
- ✅ 能够改变主体的服装和动作（基于主体一致性）
- ✅ 保持主体的脸部特征、发型不变
- ✅ 生成写实风格的拜年场景图片
- ✅ 成本降低（比 max 模型便宜）

## 📊 如果效果不满意
如果 wan2.5-i2i-preview 的动作改变效果不理想，可以考虑切换到：
- **wanx2.1-imageedit**（0.14元/张，500张免费）
  - 优点：最便宜，免费额度最多
  - 缺点：不确定是否支持改变动作，可能更偏向修饰

## 📚 相关文档
- [通义万相官方文档](https://help.aliyun.com/zh/model-studio/developer-reference/wanxiang-image-generation-and-editing)
- [模型价格表](https://help.aliyun.com/zh/model-studio/developer-reference/tongyi-wanxiang-metering-and-billing)

## ⚠️ 注意事项
- API Key 保持不变（同一个百炼账号）
- 云函数环境变量 `DASHSCOPE_API_KEY` 无需修改
- API 端点和请求格式与 qwen-image-edit-max 相同
- 密切关注生成效果，如不满意可快速切换到其他模型

