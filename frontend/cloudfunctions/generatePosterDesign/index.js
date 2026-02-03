/**
 * 云函数：AI 生成海报设计方案
 *
 * 说明：
 * - 生成海报的视觉风格描述、配色方案、装饰元素等
 * - 前端根据 AI 返回的设计指令，使用 Canvas 绘制海报
 */

const cloud = require("wx-server-sdk");
const https = require("https");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// 默认设计方案（AI 未配置时使用）
const DEFAULT_DESIGNS = {
  papercut_01: {
    name: "国潮剪纸",
    background: {
      type: "gradient",
      colors: ["#C41E3A", "#8B0000"],
      direction: "vertical"
    },
    decorations: ["福字", "剪纸花纹", "金色边框"],
    textColor: "#FFD700",
    description: "红色渐变背景，金色福字居中，四角剪纸装饰"
  },
  chinese_01: {
    name: "新中式",
    background: {
      type: "gradient",
      colors: ["#8B0000", "#4A0000"],
      direction: "vertical"
    },
    decorations: ["祥云", "灯笼", "金色飘带"],
    textColor: "#FFD700",
    description: "深红色背景，祥云缭绕，底部悬挂灯笼"
  },
  pixel_01: {
    name: "像素喜庆",
    background: {
      type: "gradient",
      colors: ["#FF4500", "#DC143C"],
      direction: "radial"
    },
    decorations: ["像素烟花", "金色方块", "复古边框"],
    textColor: "#FFFF00",
    description: "橙红色渐变，像素风烟花，金色几何装饰"
  }
};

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
  const { 
    scene = "moments", 
    target = "grandparents", 
    templateId = "papercut_01",
    copyText = "", // 传入生成的文案，用于生成匹配的视觉风格
    timestamp = Date.now() 
  } = event || {};
  
  const apiUrl = process.env.AI_API_URL || "";
  const apiKey = process.env.AI_API_KEY || "";

  console.log("🎨 [generatePosterDesign] 云函数启动");
  console.log("📝 [generatePosterDesign] 输入参数：", { scene, target, templateId, timestamp });
  console.log("🔧 [generatePosterDesign] API URL:", apiUrl);
  console.log("🔑 [generatePosterDesign] API Key 配置:", apiKey ? "已配置" : "未配置");

  // 如果 AI 未配置，返回默认设计方案
  if (!apiUrl || !apiKey) {
    console.warn("⚠️ [generatePosterDesign] AI 未配置，返回默认设计方案");
    return { 
      success: false, 
      reason: "ai_not_configured", 
      design: DEFAULT_DESIGNS[templateId] || DEFAULT_DESIGNS.papercut_01 
    };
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
    teacher_leader: "老师领导",
    partner_parents: "对象父母"
  };

  const sceneName = sceneMap[scene] || scene;
  const targetName = targetMap[target] || target;

  const prompt = `你是一位专业的海报设计师。请为春节拜年海报设计一个视觉方案。

**设计要求**：
- 场景：${sceneName}
- 对象：${targetName}
- 风格：${templateId}（${DEFAULT_DESIGNS[templateId]?.name || "传统喜庆"}）
${copyText ? `- 文案内容：${copyText.substring(0, 50)}...` : ""}

**输出格式**：
请直接返回 JSON 对象，不要包含任何其他文字。格式如下：
{
  "name": "设计方案名称",
  "background": {
    "type": "gradient 或 solid",
    "colors": ["#颜色1", "#颜色2"],
    "direction": "vertical 或 horizontal 或 radial"
  },
  "decorations": ["装饰元素1", "装饰元素2", "装饰元素3"],
  "textColor": "#文字颜色",
  "accentColor": "#强调色",
  "description": "整体设计描述（50字以内）"
}

**设计原则**：
- 配色要符合春节氛围（红色系、金色系为主）
- 装饰元素要有创意，避免老套
- 适合 ${sceneName} 场景发送给 ${targetName}
- 考虑文案的可读性，背景不要太花哨
- 每次生成要有不同的创意

请发挥创意，生成一个独特的设计方案！`;

  console.log("📤 [generatePosterDesign] 准备调用 DeepSeek API...");

  try {
    const requestBody = {
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "你是一位专业的海报设计师，擅长春节主题的视觉设计。" },
        { role: "user", content: prompt }
      ],
      temperature: 0.9, // 高创造性
      max_tokens: 500
    };

    console.log("🌐 [generatePosterDesign] 请求体：", JSON.stringify(requestBody, null, 2));

    const res = await requestJson(
      apiUrl,
      { Authorization: `Bearer ${apiKey}` },
      requestBody
    );

    console.log("📥 [generatePosterDesign] API 响应：", JSON.stringify(res, null, 2));

    const content =
      res?.choices?.[0]?.message?.content ||
      res?.result ||
      res?.data ||
      "";

    console.log("📄 [generatePosterDesign] 提取的内容：", content);

    let design = null;
    try {
      design = JSON.parse(content);
      console.log("✅ [generatePosterDesign] 解析成功");
    } catch (e) {
      console.error("❌ [generatePosterDesign] JSON 解析失败：", e.message);
      design = null;
    }

    if (!design || !design.background) {
      console.warn("⚠️ [generatePosterDesign] 设计方案格式错误，返回默认方案");
      return { 
        success: false, 
        reason: "ai_parse_failed", 
        design: DEFAULT_DESIGNS[templateId] || DEFAULT_DESIGNS.papercut_01 
      };
    }

    console.log("🎉 [generatePosterDesign] AI 设计成功！");
    return { success: true, design };
  } catch (e) {
    console.error("❌ [generatePosterDesign] API 调用失败：", e.message);
    console.error("❌ [generatePosterDesign] 错误详情：", e);
    return { 
      success: false, 
      reason: "ai_call_failed", 
      error: e.message, 
      design: DEFAULT_DESIGNS[templateId] || DEFAULT_DESIGNS.papercut_01 
    };
  }
};

