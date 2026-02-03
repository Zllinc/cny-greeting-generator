# 🚀 云函数部署步骤

## 问题：为什么 AI 还是调用本地模板？

**原因**：云函数代码没有上传到云端，云端还是旧版本代码。

---

## 解决步骤（图文教程）

### 步骤 1：打开微信开发者工具

确保你已经打开了项目（`/Users/cunzili/Desktop/lzc/frontend`）。

---

### 步骤 2：找到云函数文件夹

在左侧文件树中：
1. 找到 `cloudfunctions/` 文件夹
2. 展开该文件夹
3. 你会看到三个云函数：
   - `generateCopyAI` ⭐ 这是我们要部署的
   - `getCopyTemplates`
   - `getTemplateList`

---

### 步骤 3：上传并部署云函数

**重要**：必须使用"云端安装依赖"选项！

1. **右键点击** `generateCopyAI` 文件夹
2. 在弹出菜单中选择：
   ```
   上传并部署：云端安装依赖
   ```
   
   **注意**：
   - ✅ 选择 **"云端安装依赖"**（推荐，会自动安装 wx-server-sdk）
   - ❌ 不要选择 "仅上传"（缺少依赖会报错）
   - ❌ 不要选择 "本地安装依赖后上传"（本地环境可能不同）

3. 等待上传完成
   - 右下角会显示上传进度
   - 成功后显示 **"上传成功"** 提示

---

### 步骤 4：验证部署成功

#### 方法 A：在开发者工具中查看

1. 点击顶部"云开发"按钮
2. 左侧菜单选择"云函数"
3. 找到 `generateCopyAI`
4. 查看"修改时间"是否更新为最近时间
5. 点击进入详情 → "代码" → 查看是否有 `deepseek-chat` 关键字

#### 方法 B：测试调用

1. 在小程序中：
   - 进入 Flow 页面
   - **打开"AI 生成文案"开关**
   - 点击"一键生成"
2. 进入 Result 页面：
   - 如果显示 **"AI 生成"** → ✅ 成功
   - 如果显示 **"本地模板"** → ❌ 仍有问题

---

### 步骤 5：查看新的云函数日志

1. 在云开发控制台 → 云函数 → `generateCopyAI` → "日志"
2. 找到最新的调用记录（刚才测试的）
3. 点击查看详情

**成功的日志应该包含**：
```
AI API URL: https://api.deepseek.com/chat/completions
API Key configured: true
Calling DeepSeek API...
DeepSeek API response: {...}
Generated copies: [...]
```

**如果仍然只显示 "Hello World"**：
- 说明部署没有成功
- 请重新执行步骤 3
- 或者尝试先删除云函数，再重新上传

---

## 常见问题排查

### Q1: 右键菜单没有"上传并部署"选项？

**原因**：未开通云开发或未绑定云环境。

**解决**：
1. 点击顶部"云开发"按钮
2. 确认云环境 ID（在 `app.js` 中配置）
3. 如果提示"未开通"，点击"开通云开发"

---

### Q2: 上传时报错 "cloudfunctionRoot not set"？

**原因**：`project.config.json` 中未配置云函数根目录。

**解决**：
1. 打开 `frontend/project.config.json`
2. 确认是否有以下配置：
   ```json
   {
     "cloudfunctionRoot": "cloudfunctions/"
   }
   ```
3. 如果没有，添加后保存并重新打开项目

---

### Q3: 上传时报错 "code size too large"？

**原因**：云函数代码包过大（通常是 node_modules）。

**解决**：
1. 删除 `cloudfunctions/generateCopyAI/node_modules/` 文件夹
2. 使用 **"云端安装依赖"** 选项重新上传

---

### Q4: 部署后仍然显示"本地模板"？

**检查清单**：
- [ ] 确认已上传最新代码（查看云函数日志）
- [ ] 确认环境变量已配置（`AI_API_URL` 和 `AI_API_KEY`）
- [ ] 确认 **打开了 AI 开关**（Flow 页面 Step 4）
- [ ] 确认 DeepSeek API Key 有效（访问 platform.deepseek.com 查看额度）
- [ ] 查看云函数日志是否有报错

---

### Q5: 云函数日志显示 "ai_call_failed"？

**可能原因**：
1. DeepSeek API Key 无效或额度用完
2. 网络问题（云函数网络连接 DeepSeek 失败）
3. API 地址错误

**解决**：
1. 访问 https://platform.deepseek.com/ 确认 API Key 状态
2. 尝试重新生成 API Key
3. 确认环境变量中的 URL 是：`https://api.deepseek.com/chat/completions`

---

## 快速验证脚本（可选）

如果你想在部署前测试 DeepSeek API 是否可用，可以运行：

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -d '{
    "model": "deepseek-chat",
    "messages": [
      {"role": "user", "content": "生成一条春节祝福语"}
    ]
  }'
```

**注意**：将 `YOUR_API_KEY_HERE` 替换为你的真实 API Key

**预期返回**：
```json
{
  "id": "chatcmpl-xxx",
  "choices": [{
    "message": {
      "content": "祝您新春快乐，阖家幸福！"
    }
  }]
}
```

---

## 部署成功后的效果

**Flow 页面**：
- Step 4 显示 `[✓] AI 生成文案` （开关打开）

**Result 页面**：
- 文案来源显示：**AI 生成** ✅
- 文案更加多样化、个性化
- 不再是固定的模板文案

---

**最后更新**：2026-01-25  
**相关文档**：[DeepSeek-API-Config.md](./docs/tech/DeepSeek-API-Config.md)

