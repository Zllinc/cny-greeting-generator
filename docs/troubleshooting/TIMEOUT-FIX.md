# ⏰ 云函数超时问题修复

## 🔴 问题诊断

**错误信息**：
```json
{
  "errorCode": -1,
  "errorMessage": "Invoking task timed out after 3 seconds",
  "statusCode": 433
}
```

**日志显示**：
```
Duration: 3000ms
ERROR: Invoking task timed out after 3 seconds
```

**原因分析**：
1. 微信云函数的**默认超时时间是 3 秒**
2. 调用 DeepSeek API 生成文案通常需要 **5-10 秒**
3. 云函数在 AI 返回结果前就超时了

---

## ✅ 解决方案

### 方法 1：在云开发控制台修改（推荐，最快）

#### 步骤 1：进入云函数配置

1. 在微信开发者工具中，点击顶部 **"云开发"** 按钮
2. 左侧菜单 → **"云函数"**
3. 找到 `generateCopyAI` 云函数，点击进入详情

#### 步骤 2：修改超时时间

1. 点击 **"函数配置"** 标签（或 "配置" 标签）
2. 找到 **"超时时间"** 配置项（单位：秒）
3. 将当前值（3 秒）改为 **20 秒**
4. 点击 **"保存"** 按钮

**推荐配置**：
| 云函数 | 推荐超时时间 | 说明 |
|--------|-------------|------|
| `generateCopyAI` | **20 秒** | AI 生成需要较长时间 |
| `getCopyTemplates` | 10 秒 | 查询数据库或返回模板 |
| `getTemplateList` | 10 秒 | 查询模板列表 |

#### 步骤 3：验证配置

1. 返回小程序，重新点击"一键生成"
2. 应该会看到"AI 创作中..."加载提示
3. 等待 5-10 秒后，文案生成成功
4. 查看云函数日志，应该显示成功

---

### 方法 2：通过代码配置（已完成 ✅）

我已经为你创建了配置文件，包含超时时间设置：

**生成的文件**：
```
frontend/cloudfunctions/
├── generateCopyAI/
│   ├── index.js
│   ├── package.json
│   └── config.json  ← ✅ 新增（超时 20 秒）
├── getCopyTemplates/
│   ├── index.js
│   ├── package.json
│   └── config.json  ← ✅ 新增（超时 10 秒）
└── getTemplateList/
    ├── index.js
    ├── package.json
    └── config.json  ← ✅ 新增（超时 10 秒）
```

**配置文件内容**（`generateCopyAI/config.json`）：
```json
{
  "permissions": {
    "openapi": []
  },
  "timeout": 20,
  "envVariables": {}
}
```

#### 重新部署云函数

**重要**：创建配置文件后，必须重新部署云函数才能生效！

1. 在微信开发者工具中，右键点击 `cloudfunctions/generateCopyAI/` 文件夹
2. 选择 **"上传并部署：云端安装依赖"**
3. 等待上传完成

如果想一次性部署所有云函数：
- 右键点击 `cloudfunctions/getCopyTemplates/` → 上传并部署
- 右键点击 `cloudfunctions/getTemplateList/` → 上传并部署

---

## 🧪 测试验证

### 测试 1：超时时间是否生效

1. 在小程序中，打开 AI 开关，点击"一键生成"
2. 观察等待时间：
   - ❌ 如果 3 秒后就报错 → 配置未生效，检查上述步骤
   - ✅ 如果等待 5-10 秒后成功 → 配置已生效

### 测试 2：查看云函数日志

1. 在云开发控制台 → 云函数 → `generateCopyAI` → 日志
2. 找到最新的调用记录
3. 查看 **Duration**（执行时间）：
   - 应该显示类似 `Duration: 6543ms`（6.5 秒）
   - 不应该再是 `Duration: 3000ms` 并报超时错误

**成功的日志示例**：
```
START RequestId: xxx
🔍 [generateCopyAI] 云函数启动
🔑 [generateCopyAI] API Key 配置: 已配置
📤 [generateCopyAI] 准备调用 DeepSeek API...
📥 [generateCopyAI] API 响应：{...}
✅ [generateCopyAI] 解析成功，文案数量：3
🎉 [generateCopyAI] AI 生成成功！
END RequestId: xxx
Report Duration: 8234ms Memory: 256MB  ← 注意这里的时间
```

---

## 📊 超时时间配置说明

### 为什么需要调整超时时间？

| 操作 | 典型耗时 | 默认超时 | 是否需要调整 |
|------|---------|---------|-------------|
| 本地文案查询 | < 10ms | 3 秒 | ❌ 不需要 |
| 云数据库查询 | 100-500ms | 3 秒 | ❌ 不需要 |
| **AI 文案生成** | **5-10 秒** | **3 秒** | **✅ 需要！** |
| 图片上传（大文件） | 2-5 秒 | 3 秒 | ⚠️ 建议调整 |

### 超时时间设置建议

**原则**：
- ✅ 不要设置过短（容易超时）
- ✅ 不要设置过长（浪费资源，影响用户体验）
- ✅ 根据实际业务需求设置

**推荐值**：
```javascript
// 快速查询类
timeout: 5  // 5 秒

// AI 生成类
timeout: 20  // 20 秒（推荐）或 30 秒

// 大文件处理
timeout: 60  // 最大值
```

---

## 🚨 常见问题

### Q1: 修改了超时时间，为什么还是超时？

**原因 1**：没有保存配置

**解决**：
- 在云开发控制台修改后，确认点击了"保存"按钮
- 页面刷新后，重新查看配置是否已更新

**原因 2**：没有重新部署云函数

**解决**：
- 如果是在控制台修改，无需重新部署
- 如果是修改了 `config.json` 文件，必须重新上传部署

**原因 3**：网络问题，API 真的很慢

**解决**：
- 检查 DeepSeek API 是否正常（访问 https://platform.deepseek.com/）
- 尝试使用 curl 测试 API 响应速度
- 或者切换到其他 AI 服务（如 Groq，速度更快）

---

### Q2: 超时时间可以设置多长？

**最大值**：60 秒（微信云函数的限制）

**建议**：
- 普通查询：5-10 秒
- AI 生成：20-30 秒
- 文件处理：30-60 秒

**注意**：
- 超时时间越长，用户等待时间越长
- 如果云函数执行超过 60 秒，会强制超时
- 建议在合理范围内设置，并在前端显示加载提示

---

### Q3: 为什么有时候很快，有时候超时？

**可能原因**：
1. **冷启动**：云函数长时间未使用，首次调用需要初始化（增加 1-2 秒）
2. **AI 负载**：DeepSeek API 在高峰期可能响应较慢
3. **网络波动**：云函数到 DeepSeek 服务器的网络延迟

**解决方案**：
- 设置合理的超时时间（20 秒）可以覆盖大部分情况
- 在前端显示加载提示，告知用户正在生成
- 考虑添加重试机制（如果超时，允许用户重试）

---

### Q4: 能不能让 AI 生成更快？

**优化方法**：

1. **使用更快的 AI 服务**：
   - Groq（免费，速度极快，但额度有限）
   - DeepSeek（性价比高，速度适中）

2. **减少生成内容**：
   - 当前生成 3 条文案，可以改为只生成 1 条
   - 减少单条文案的字数限制

3. **调整 `max_tokens` 参数**：
   ```javascript
   // 在 generateCopyAI/index.js 中
   max_tokens: 300  // 从 500 减少到 300
   ```

4. **使用缓存**（后续优化）：
   - 将相同场景的 AI 文案缓存到云数据库
   - 下次直接返回缓存，不调用 AI

---

## 📝 完整修复步骤总结

### ✅ 快速修复（5 分钟）

1. **打开云开发控制台**
   - 微信开发者工具 → 云开发 → 云函数 → `generateCopyAI`

2. **修改超时时间**
   - 函数配置 → 超时时间 → 改为 `20` 秒 → 保存

3. **测试验证**
   - 小程序中打开 AI 开关 → 一键生成
   - 等待 5-10 秒，应该成功生成文案

---

### ✅ 完整修复（使用配置文件）

1. **我已经创建了配置文件**
   - `generateCopyAI/config.json`（超时 20 秒）
   - `getCopyTemplates/config.json`（超时 10 秒）
   - `getTemplateList/config.json`（超时 10 秒）

2. **重新部署云函数**
   - 右键 `generateCopyAI/` → 上传并部署：云端安装依赖
   - 等待上传完成

3. **测试验证**
   - 小程序中重新生成文案
   - 查看云函数日志，确认 Duration 不再是 3000ms

---

## 🎯 预期效果

### 修复前 ❌

```
Duration: 3000ms
ERROR: Invoking task timed out after 3 seconds
```

**用户体验**：
- 点击"一键生成"
- 等待 3 秒
- 报错："调用失败"

---

### 修复后 ✅

```
Duration: 7234ms
🎉 [generateCopyAI] AI 生成成功！
```

**用户体验**：
- 点击"一键生成"
- 显示"AI 创作中..."
- 等待 5-10 秒
- 成功生成文案 🎉

---

## 🔗 相关文档

- [DeepSeek-API-Config.md](./docs/tech/DeepSeek-API-Config.md) - AI 配置指南
- [AI-CONFIG-AND-DEBOUNCE.md](./AI-CONFIG-AND-DEBOUNCE.md) - 防抖功能说明
- [DEPLOY-STEPS.md](./DEPLOY-STEPS.md) - 云函数部署步骤

---

**最后更新**：2026-01-25  
**问题状态**：✅ 已修复（配置文件已创建）  
**下一步**：重新部署云函数，测试验证

