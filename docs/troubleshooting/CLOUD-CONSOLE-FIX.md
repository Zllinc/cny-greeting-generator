# 🛠️ 在云开发控制台直接修复云函数代码

## 问题

从本地上传云函数后，云端仍然运行旧版本代码（有 "Hello World" 输出）。

## 解决方案：在云开发控制台网页版直接编辑代码

---

## 步骤 1：访问云开发控制台网页版

### 方法 A：从微信开发者工具跳转
1. 在微信开发者工具中，点击顶部 **"云开发"** 按钮
2. 点击右上角的 **"进入控制台"** 或 **"管理"** 按钮
3. 会自动打开浏览器，进入云开发控制台

### 方法 B：直接访问
1. 打开浏览器，访问：https://console.cloud.tencent.com/tcb
2. 使用微信扫码登录
3. 选择你的云环境：`cloud1-9ge3zxvo98f0919b`

---

## 步骤 2：编辑云函数代码

1. 在控制台左侧菜单中，点击 **"云函数"**
2. 在云函数列表中找到 **`generateCopyAI`**
3. 点击函数名称，进入详情页
4. 点击 **"函数代码"** 标签
5. 你会看到一个代码编辑器，里面显示当前的云函数代码

---

## 步骤 3：替换为最新代码

### 删除旧代码

在代码编辑器中，**全选所有代码**（Ctrl+A 或 Cmd+A），然后删除。

### 复制粘贴新代码

将以下**完整代码**复制并粘贴到代码编辑器中：

```javascript
/**
 * 云函数：AI 生成拜年文案
 *
 * 说明：
 * - 需要在云函数环境变量中配置 AI_API_URL / AI_API_KEY
 * - 若未配置或调用失败，会返回模板文案作为兜底
 */

const cloud = require("wx-server-sdk");
const https = require("https");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const FALLBACK = [
  { id: "safe_default", style: "safe", text: "新年快乐！祝您身体健康、万事如意！" },
  { id: "warm_default", style: "warm", text: "新的一年，愿您平安喜乐、阖家幸福！" },
  { id: "light_default", style: "light", text: "过年好～祝您好运连连、福气满满！" }
];

function requestJson(url, headers, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const u = new URL(url);
    const req = https.request(
      {
        method: "POST",
        hostname: u.hostname,
        path: u.pathname + u.search,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
          ...headers
        }
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          try {
            const json = JSON.parse(raw || "{}");
            resolve(json);
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

exports.main = async (event) => {
  const { scene = "moments", target = "grandparents" } = event || {};
  const apiUrl = process.env.AI_API_URL || "";
  const apiKey = process.env.AI_API_KEY || "";

  console.log("🔍 [generateCopyAI] 云函数启动");
  console.log("📝 [generateCopyAI] 输入参数：", { scene, target });
  console.log("🔧 [generateCopyAI] API URL:", apiUrl);
  console.log("🔑 [generateCopyAI] API Key 配置:", apiKey ? "已配置" : "未配置");

  if (!apiUrl || !apiKey) {
    console.warn("⚠️ [generateCopyAI] AI 未配置，返回默认文案");
    return { success: false, reason: "ai_not_configured", copies: FALLBACK };
  }

  // 场景映射
  const sceneMap = {
    moments: "朋友圈",
    family_group: "家族群",
    elders_dm: "私信发给长辈"
  };
  const targetMap = {
    grandparents: "爷爷奶奶",
    aunt_uncle: "叔叔阿姨",
    other: "亲友"
  };

  const sceneName = sceneMap[scene] || scene;
  const targetName = targetMap[target] || target;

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

  console.log("📤 [generateCopyAI] 准备调用 DeepSeek API...");

  try {
    const requestBody = {
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "你是一位专业的中文文案助手，擅长创作春节拜年文案。" },
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 500
    };

    console.log("🌐 [generateCopyAI] 请求体：", JSON.stringify(requestBody, null, 2));

    const res = await requestJson(
      apiUrl,
      { Authorization: `Bearer ${apiKey}` },
      requestBody
    );

    console.log("📥 [generateCopyAI] API 响应：", JSON.stringify(res, null, 2));

    const content =
      res?.choices?.[0]?.message?.content ||
      res?.result ||
      res?.data ||
      "";

    console.log("📄 [generateCopyAI] 提取的内容：", content);

    let copies = [];
    try {
      copies = JSON.parse(content);
      console.log("✅ [generateCopyAI] 解析成功，文案数量：", copies.length);
    } catch (e) {
      console.error("❌ [generateCopyAI] JSON 解析失败：", e.message);
      copies = [];
    }

    if (!Array.isArray(copies) || copies.length < 3) {
      console.warn("⚠️ [generateCopyAI] 文案数量不足或格式错误，返回默认文案");
      return { success: false, reason: "ai_parse_failed", copies: FALLBACK };
    }

    console.log("🎉 [generateCopyAI] AI 生成成功！");
    return { success: true, copies };
  } catch (e) {
    console.error("❌ [generateCopyAI] API 调用失败：", e.message);
    console.error("❌ [generateCopyAI] 错误详情：", e);
    return { success: false, reason: "ai_call_failed", error: e.message, copies: FALLBACK };
  }
};
```

---

## 步骤 4：保存并部署

1. 代码粘贴完成后，检查是否完整（最后一行应该是 `};`）
2. 点击底部的 **"保存"** 按钮
3. 然后点击 **"部署"** 按钮（或 "保存并部署"）
4. 等待部署完成（通常几秒钟）

---

## 步骤 5：验证修复

### 方法 A：查看代码是否更新

1. 刷新页面
2. 查看代码中是否：
   - ✅ 有 `console.log("🔍 [generateCopyAI] 云函数启动")`
   - ✅ 有 `model: "deepseek-chat"`
   - ❌ **没有** `console.log("Hello World")`

### 方法 B：测试调用

1. 返回微信开发者工具
2. 重新编译小程序
3. 进入 Flow 页面，打开 "AI 生成文案" 开关
4. 点击 "一键生成"
5. 查看 Result 页面：
   - 应该显示 **"AI 生成"** ✅
   - 文案应该是 AI 生成的新内容，而不是固定模板

### 方法 C：查看云函数日志

1. 在云开发控制台，点击 **"日志"** 标签
2. 找到最新的调用记录
3. 点击查看详情
4. **成功的日志应该包含**：
   ```
   🔍 [generateCopyAI] 云函数启动
   📝 [generateCopyAI] 输入参数：{ scene: 'moments', target: 'grandparents' }
   🔧 [generateCopyAI] API URL: https://api.deepseek.com/...
   🔑 [generateCopyAI] API Key 配置: 已配置
   📤 [generateCopyAI] 准备调用 DeepSeek API...
   📥 [generateCopyAI] API 响应：{...}
   ✅ [generateCopyAI] 解析成功，文案数量：3
   🎉 [generateCopyAI] AI 生成成功！
   ```

5. **如果仍然只有 "Hello World"**：
   - 说明保存/部署没有生效
   - 尝试清除浏览器缓存，重新访问控制台
   - 或者尝试删除云函数，重新创建

---

## 常见问题

### Q1: 保存时提示 "代码格式错误"？

**原因**：可能复制时缺少了部分代码，或有隐藏字符。

**解决**：
1. 重新全选并删除代码编辑器中的所有内容
2. 确保复制时包含了最开头的 `/**` 和最后的 `};`
3. 重新粘贴

---

### Q2: 部署后仍然是旧代码？

**原因**：浏览器缓存。

**解决**：
1. 强制刷新页面（Ctrl+F5 或 Cmd+Shift+R）
2. 或清除浏览器缓存后重新登录

---

### Q3: 云函数日志显示 "ai_call_failed"？

**可能原因**：
1. DeepSeek API Key 无效
2. 网络问题
3. API 地址错误

**解决**：
1. 检查环境变量中的 `AI_API_URL` 和 `AI_API_KEY`
2. 确认 API URL 是：`https://api.deepseek.com/chat/completions`（或 `/v1/chat/completions`）
3. 访问 https://platform.deepseek.com/ 确认 API Key 状态

---

### Q4: 如何测试 DeepSeek API 是否可用？

在控制台的 **"函数测试"** 标签中，点击 **"测试"** 按钮，输入：

```json
{
  "scene": "moments",
  "target": "grandparents"
}
```

然后查看返回结果和日志。

---

## 为什么会出现这个问题？

**推测原因**：
1. 你之前可能在云开发控制台网页版中测试时添加了 `console.log("Hello World")`
2. 后来从本地上传时，云端存在版本冲突
3. 微信云函数的部署机制可能有缓存，导致旧代码没有被完全覆盖

**最佳实践**：
- ✅ 始终从本地上传，不要在云端直接修改
- ✅ 如果要测试，使用 console.log 带明显标识（如 `[DEBUG]`）
- ✅ 部署后检查云函数日志，确认代码已更新

---

**最后更新**：2026-01-25  
**相关文档**：[DEPLOY-STEPS.md](./DEPLOY-STEPS.md)、[DeepSeek-API-Config.md](./docs/tech/DeepSeek-API-Config.md)

