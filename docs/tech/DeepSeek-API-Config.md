# DeepSeek API 配置指南

本文档详细说明如何配置 DeepSeek API 来实现 AI 文案生成功能。

---

## 一、申请 DeepSeek API Key

### 1.1 注册账号
1. 访问 [DeepSeek 开放平台](https://platform.deepseek.com/)
2. 点击右上角"登录/注册"
3. 使用邮箱或手机号完成注册

### 1.2 获取 API Key
1. 登录后进入"API Keys"页面
2. 点击"创建新的 API Key"
3. 复制并**安全保存**你的 API Key（只显示一次）

### 1.3 免费额度
- DeepSeek 提供免费试用额度（通常是 500 万 tokens）
- 新用户注册即可获得
- 查看当前额度：进入"用量"页面

---

## 二、配置云函数环境变量

### 2.1 在微信开发者工具中配置

1. **打开云开发控制台**
   - 点击工具栏"云开发"按钮
   - 进入你的云环境（`cloud1-9ge3zxvo98f0919b`）

2. **进入云函数配置**
   - 左侧菜单选择"云函数"
   - 找到 `generateCopyAI` 云函数
   - 点击"配置" → "环境变量"

3. **添加环境变量**

   | 变量名 | 变量值 | 说明 |
   |--------|--------|------|
   | `AI_API_URL` | `https://api.deepseek.com/chat/completions` | DeepSeek API 端点地址 |
   | `AI_API_KEY` | `sk-xxxxxxxxxxxxxxxx` | 你的 DeepSeek API Key |

   **注意**：
   - `AI_API_URL` 也可以设置为 `https://api.deepseek.com/v1/chat/completions`（两者等价）
   - `AI_API_KEY` 必须替换为你申请的真实 Key
   - Key 格式通常为 `sk-` 开头的长字符串

4. **保存并重新部署**
   - 点击"确定"保存环境变量
   - 右键点击 `generateCopyAI` 云函数
   - 选择"上传并部署：云端安装依赖"

### 2.2 在云开发控制台网页版配置（备选方案）

如果微信开发者工具配置有问题，可以使用网页版控制台：

1. 访问 [微信云开发控制台](https://console.cloud.tencent.com/tcb)
2. 选择你的环境 `cloud1-9ge3zxvo98f0919b`
3. 左侧菜单进入"云函数" → "函数配置"
4. 找到 `generateCopyAI`，点击"编辑"
5. 在"环境变量"区域添加上述配置
6. 保存后重新部署

---

## 三、API 调用说明

### 3.1 请求格式

我们的云函数会发送如下格式的请求到 DeepSeek API：

```json
{
  "model": "deepseek-chat",
  "messages": [
    {
      "role": "system",
      "content": "你是一位专业的中文文案助手，擅长创作春节拜年文案。"
    },
    {
      "role": "user",
      "content": "你是一位专业的中文文案助手。请为用户生成三条春节拜年文案..."
    }
  ],
  "temperature": 0.8,
  "max_tokens": 500
}
```

**参数说明**：
- `model`: 使用 `deepseek-chat`（对话模式）或 `deepseek-reasoner`（推理模式，更慢但更准确）
- `messages`: 对话历史，包含 `system`（系统提示）和 `user`（用户输入）
- `temperature`: 0-1 之间，越高越有创造性，我们设置为 0.8
- `max_tokens`: 限制输出长度，避免超额消费

### 3.2 响应格式

DeepSeek 返回的 JSON 格式（兼容 OpenAI）：

```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "deepseek-chat",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "[{\"style\":\"safe\",\"text\":\"...\"},{\"style\":\"warm\",\"text\":\"...\"},{\"style\":\"light\",\"text\":\"...\"}]"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 150,
    "completion_tokens": 200,
    "total_tokens": 350
  }
}
```

我们的代码会提取 `choices[0].message.content` 并解析为 JSON 数组。

---

## 四、提示词（Prompt）设计

### 4.1 当前提示词

我们的提示词设计（在 `generateCopyAI/index.js` 第 63-90 行）：

```javascript
const prompt = `你是一位专业的中文文案助手。请为用户生成三条春节拜年文案，具体要求如下：

**场景**：${sceneName}
**对象**：${targetName}

**风格要求**：
1. "safe"（稳妥款）：正式得体、符合传统礼节，适合长辈或正式场合
2. "warm"（温暖款）：温馨感人、表达真挚情感，适合亲近的家人
3. "light"（轻松款）：轻松活泼、幽默俏皮，适合年轻人或朋友

**输出格式**：
请直接返回 JSON 数组，不要包含任何其他文字或解释。格式如下：
[
  {"style":"safe","text":"文案内容1"},
  {"style":"warm","text":"文案内容2"},
  {"style":"light","text":"文案内容3"}
]

**注意事项**：
- 每条文案字数控制在 30-80 字之间
- 内容要符合春节拜年场景
- 语气要符合对应的风格定位
- 不要使用过于老套的祝福语`;
```

**动态参数**：
- `sceneName`: 场景名称（朋友圈/家族群/私信发给长辈）
- `targetName`: 对象名称（爷爷奶奶/叔叔阿姨/亲友）

### 4.2 提示词优化建议

如果想要更好的效果，可以调整提示词：

**增加示例（Few-shot Learning）**：
```javascript
const prompt = `...

**示例输出**：
[
  {"style":"safe","text":"爷爷奶奶新年好！祝您身体健康、福如东海！天冷了记得多添衣服，我很快就回家看您！"},
  {"style":"warm","text":"爷爷奶奶，又是一年春节到，最想念的还是您的笑容和年夜饭的味道。祝您笑口常开，福寿安康！"},
  {"style":"light","text":"爷爷奶奶过年好呀～龙年到啦，祝您龙马精神、越活越年轻！我已经准备好压岁钱啦（开玩笑的哈哈）！"}
]

现在请按照同样格式生成...`;
```

**增加长度控制**：
```javascript
temperature: 0.7,  // 降低随机性，更稳定
max_tokens: 400,   // 减少 token 消耗
```

---

## 五、测试 API 配置

### 5.1 使用 curl 测试（推荐）

在配置云函数前，先用命令行测试 API 是否可用：

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -d '{
        "model": "deepseek-chat",
        "messages": [
          {"role": "system", "content": "你是一位专业的中文文案助手。"},
          {"role": "user", "content": "生成一条春节祝福语"}
        ],
        "stream": false
      }'
```

**替换 `YOUR_API_KEY_HERE` 为你的真实 API Key**。

**成功响应示例**：
```json
{
  "id": "chatcmpl-...",
  "choices": [
    {
      "message": {
        "content": "祝您新春快乐，阖家幸福！"
      }
    }
  ]
}
```

### 5.2 在小程序中测试

配置好云函数后，在小程序中：

1. 进入"选择场景和模板"页面
2. 打开"使用 AI 生成文案"开关
3. 点击"开始生成"
4. 在结果页查看文案来源标识：
   - "AI 生成" → 成功调用 DeepSeek
   - "云端模板" → AI 未配置或失败，使用云函数备用模板
   - "本地模板" → 云函数未部署，使用本地备用模板

### 5.3 查看云函数日志

1. 打开云开发控制台
2. 进入"云函数" → `generateCopyAI`
3. 点击"日志"查看调用记录
4. 查找是否有报错信息：
   - `ai_not_configured`: 环境变量未配置
   - `ai_call_failed`: API 调用失败（检查网络、Key 是否正确）
   - `ai_parse_failed`: AI 返回格式不符合预期（可能需要优化提示词）

---

## 六、成本控制

### 6.1 DeepSeek 定价

根据 [DeepSeek 定价页面](https://platform.deepseek.com/pricing)：

| 模型 | 输入价格 | 输出价格 |
|------|---------|---------|
| deepseek-chat | ¥0.001 / 1K tokens | ¥0.002 / 1K tokens |
| deepseek-reasoner | ¥0.014 / 1K tokens | ¥0.028 / 1K tokens |

**我们的单次调用成本估算**：
- 提示词长度：约 200 tokens（输入）
- 生成文案长度：约 150 tokens（输出）
- 单次成本：`(200 * 0.001 + 150 * 0.002) / 1000 = ¥0.0005`（约 0.05 分钱）
- 免费额度可支持：`500 万 tokens / 350 tokens ≈ 14,000 次` 调用

### 6.2 节省成本建议

1. **使用 `deepseek-chat` 而非 `deepseek-reasoner`**（价格差 14 倍）
2. **设置合理的 `max_tokens`**（我们设置为 500，实际约用 150）
3. **缓存常用文案**（后续可以在云数据库中缓存相同场景的文案）
4. **仅在用户主动开启时调用 AI**（默认使用本地/云端模板）

---

## 七、故障排查

### 7.1 常见错误

| 错误信息 | 可能原因 | 解决方案 |
|---------|---------|---------|
| `ai_not_configured` | 环境变量未配置 | 检查云函数配置，添加 `AI_API_URL` 和 `AI_API_KEY` |
| `ai_call_failed` | API 调用失败 | 1. 检查 API Key 是否正确<br>2. 检查网络连接<br>3. 查看云函数日志详细错误 |
| `ai_parse_failed` | AI 返回格式错误 | 1. 检查提示词是否清晰<br>2. 尝试降低 `temperature`<br>3. 查看云函数日志中的原始返回内容 |
| `401 Unauthorized` | API Key 无效 | 重新生成 API Key 并更新配置 |
| `429 Too Many Requests` | 请求频率过高 | 1. 检查是否有循环调用<br>2. 增加请求间隔 |
| `insufficient_quota` | 额度不足 | 1. 查看账户余额<br>2. 充值或等待免费额度恢复 |

### 7.2 调试步骤

1. **检查环境变量**
   ```javascript
   // 在云函数开头添加日志
   console.log("AI_API_URL:", process.env.AI_API_URL);
   console.log("AI_API_KEY:", process.env.AI_API_KEY ? "已配置" : "未配置");
   ```

2. **打印请求和响应**
   ```javascript
   console.log("Request body:", JSON.stringify({ model, messages, temperature }));
   console.log("Response:", JSON.stringify(res));
   ```

3. **本地测试 API**
   - 使用 Postman 或 curl 测试 API 连通性
   - 确认 Key 可用后再配置云函数

---

## 八、后续优化方向

### 8.1 短期优化（MVP+）

1. **增加缓存机制**
   - 将相同场景的 AI 文案缓存到云数据库
   - 减少重复调用，节省成本

2. **多模型支持**
   - 支持切换到其他免费模型（如阿里通义千问、百度文心）
   - 配置多个 API Key 实现负载均衡

3. **提示词优化**
   - 根据用户反馈（点赞/分享）优化提示词
   - A/B 测试不同提示词效果

### 8.2 长期优化（正式版）

1. **Fine-tuning 微调模型**
   - 收集高质量的拜年文案数据集
   - 在 DeepSeek 上微调专属模型

2. **多轮对话生成**
   - 用户可以对生成的文案进行反馈："再温馨一点"
   - AI 根据反馈重新生成

3. **个性化推荐**
   - 根据用户历史偏好（选择最多的风格）调整生成策略
   - 学习用户的语言习惯

---

## 附录：完整配置检查清单

- [ ] 已注册 DeepSeek 账号
- [ ] 已创建并保存 API Key
- [ ] 已在云函数中配置 `AI_API_URL`（`https://api.deepseek.com/chat/completions`）
- [ ] 已在云函数中配置 `AI_API_KEY`（你的真实 Key）
- [ ] 已使用 curl 测试 API 连通性
- [ ] 已重新部署 `generateCopyAI` 云函数（云端安装依赖）
- [ ] 已在小程序中开启"使用 AI 生成文案"开关
- [ ] 已测试生成文案功能，确认显示"AI 生成"标识
- [ ] 已查看云函数日志，确认无报错

---

**最后更新时间**：2026-01-25  
**相关文档**：
- [How-to-Run.md](./How-to-Run.md)：运行指南
- [Tech-Design.md](./Tech-Design.md)：技术设计文档
- [DeepSeek 官方文档](https://platform.deepseek.com/docs)

