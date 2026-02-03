/**
 * 云函数：AI 生成拜年文案
 *
 * 说明：
 * - 需要在云函数环境变量中配置 AI_API_URL / AI_API_KEY
 * - 若未配置或调用失败，会返回模板文案作为兜底
 */

const cloud = require("wx-server-sdk");
const https = require("https");
const { getFallbackCopies } = require("./config/zodiac");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// ✅ 从生肖配置文件获取兜底文案
const FALLBACK = getFallbackCopies();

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
  const { scene = "moments", target = "grandparents", timestamp = Date.now() } = event || {};
  const apiUrl = process.env.AI_API_URL || "";
  const apiKey = process.env.AI_API_KEY || "";

  console.log("🔍 [generateCopyAI] 云函数启动");
  console.log("📝 [generateCopyAI] 输入参数：", { scene, target, timestamp });
  console.log("🔧 [generateCopyAI] API URL:", apiUrl);
  console.log("🔑 [generateCopyAI] API Key 配置:", apiKey ? "已配置" : "未配置");

  if (!apiUrl || !apiKey) {
    console.warn("⚠️ [generateCopyAI] AI 未配置，返回默认文案");
    return { success: false, reason: "ai_not_configured", copies: FALLBACK };
  }

  // 兼容 OpenAI 风格的 Chat Completions API（DeepSeek 也兼容此格式）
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

  // ✅ 从生肖配置文件获取提示词
  const { getAICopyPrompt, ZODIAC_CONFIG } = require("./config/zodiac");
  const aiPrompts = getAICopyPrompt();
  
  const prompt = `你是一位专业的中文文案助手。请为用户生成三条**全新的**${ZODIAC_CONFIG.name}年（${ZODIAC_CONFIG.year}年）春节拜年文案，具体要求如下：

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

**${ZODIAC_CONFIG.name}年（${ZODIAC_CONFIG.year}年）创作要求（重点）**：
- 今年是${ZODIAC_CONFIG.year}年，农历${ZODIAC_CONFIG.name}年，**禁止使用其他年份的生肖（如虎年、兔年、龙年、蛇年、羊年等）**
- 每条文案字数控制在 30-80 字之间
- ${aiPrompts.zodiacRequirement}
- 内容要符合春节拜年场景，但要有新意
- 语气要符合对应的风格定位
- **每次生成都要创作不同的内容，避免重复**
- 不要使用过于老套的祝福语（如"身体健康、万事如意"），用${ZODIAC_CONFIG.name}年特色祝福语替代
- ${aiPrompts.yearContext}
- 文案要有温度、有细节、有画面感
- ${aiPrompts.creativeTip}
- **严格禁止**：不得出现"虎年"、"兔年"、"龙年"、"蛇年"、"羊年"等其他生肖年份的字眼

请发挥创意，生成独特的${ZODIAC_CONFIG.name}年拜年文案！`;


  console.log("📤 [generateCopyAI] 准备调用 DeepSeek API...");

  try {
    const requestBody = {
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "你是一位专业的中文文案助手，擅长创作春节拜年文案。" },
        { role: "user", content: prompt }
      ],
      temperature: 0.8, // 提高创造性，确保每次生成不同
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


