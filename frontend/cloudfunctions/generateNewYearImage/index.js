// frontend/cloudfunctions/generateNewYearImage/index.js
// ✅ 使用通义万相2.5图像编辑模型 (wan2.5-i2i-preview) - 主体一致性编辑
const cloud = require("wx-server-sdk");
const https = require("https");
const { ZODIAC_CONFIG, getAIImagePrompt } = require("./config/zodiac");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// 从环境变量获取 API Key
const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || "";
// ✅ API 端点：通义万相通用图像编辑
const DASHSCOPE_API_URL = "https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation";

// 默认拜年场景提示词
const SCENE_PROMPTS = {
  moments: "朋友圈分享",
  family_group: "家族群拜年",
  elders_dm: "给长辈拜年",
  work_group: "工作群拜年"
};

const TARGET_PROMPTS = {
  grandparents: "爷爷奶奶",
  aunt_uncle: "叔叔阿姨",
  teacher_leader: "老师领导",
  partner_parents: "对象父母",
  other: "亲友"
};

/**
 * 构建生肖拜年场景提示词（已解耦生肖元素）
 * 重点：1. 严格保持面部特征  2. 只在背景添加生肖元素  3. 融入生肖祝福
 */
function buildPrompt(scene, target) {
  const sceneName = SCENE_PROMPTS[scene] || "拜年";
  const targetName = TARGET_PROMPTS[target] || "亲友";
  
  // ✅ 从配置文件获取生肖相关提示词
  const zodiacName = ZODIAC_CONFIG.name;
  const aiImagePrompts = getAIImagePrompt();
  
  return `**重要：必须完全保持图中人物的面部特征、年龄、性别、肤色、发型不变，禁止换脸或改变人物身份。**

让图中的主体做出春节拜年的动作：双手抱拳作揖、或双手捧着红色礼盒。
可以适当调整主体的服装为喜庆的红色或金色${zodiacName}年新春服饰（如果原服装不合适）。

**${zodiacName}年背景装饰（重点）**：保留原有背景的主要元素和场景，只在适当位置添加${zodiacName}年春节装饰：
- 可以在画面边缘或空白处添加：
  * ${aiImagePrompts.zodiacElements}
  * 春节元素：红灯笼、福字贴纸、中国结、金色飘带
- **不要完全替换原有背景，不要移除原有背景的主体结构**
- 保持原有场景的氛围和光线
- ${zodiacName}年元素要自然融入，不要过度

**${zodiacName}年祝福氛围**：
- ${aiImagePrompts.atmosphereElements}
- 整体色调：红色、金色为主，喜庆温暖

整体要求：
- 适合在${sceneName}发送给${targetName}
- 写实摄影风格，自然光线
- 确保人物面部清晰、可识别，与原图完全一致
- ${zodiacName}年氛围浓厚但不过度`;
}

/**
 * HTTP 请求封装（返回 JSON）
 */
function requestJson(url, headers, body, method = "POST") {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const u = new URL(url);
    
    const options = {
      hostname: u.hostname,
      port: 443,
      path: u.pathname + u.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(data),
        ...headers
      }
    };
    
    const req = https.request(options, (res) => {
      let raw = "";
      res.on("data", (chunk) => (raw += chunk));
      res.on("end", () => {
        try {
          const json = JSON.parse(raw || "{}");
          resolve(json);
        } catch (e) {
          reject(new Error(`JSON 解析失败: ${e.message}`));
        }
      });
    });
    
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

/**
 * 下载图片并转为 Base64
 * 解决通义万相 API 无法访问微信云存储临时 URL 的问题
 */
function downloadImageAsBase64(imageUrl) {
  return new Promise((resolve, reject) => {
    console.log("📥 开始下载图片:", imageUrl);
    const u = new URL(imageUrl);
    
    const options = {
      hostname: u.hostname,
      port: 443,
      path: u.pathname + u.search,
      method: "GET"
    };
    
    const req = https.request(options, (res) => {
      const chunks = [];
      
      res.on("data", (chunk) => {
        chunks.push(chunk);
      });
      
      res.on("end", () => {
        try {
          const buffer = Buffer.concat(chunks);
          const base64 = buffer.toString("base64");
          const mimeType = res.headers["content-type"] || "image/jpeg";
          const dataUri = `data:${mimeType};base64,${base64}`;
          
          console.log(`✅ 图片下载成功，大小: ${(buffer.length / 1024).toFixed(2)} KB`);
          resolve(dataUri);
        } catch (e) {
          reject(new Error(`Base64 转换失败: ${e.message}`));
        }
      });
    });
    
    req.on("error", reject);
    req.end();
  });
}

/**
 * 调用通义万相2.5图像编辑 API (wan2.5-i2i-preview)
 * 官方文档：https://help.aliyun.com/zh/model-studio/developer-reference/wanxiang-image-generation-and-editing
 */
async function callWanx25ImageEditAPI(imageUrl, prompt) {
  console.log("🎨 调用通义万相2.5图像编辑 API (wan2.5-i2i-preview)");
  console.log("📷 输入图片:", imageUrl);
  console.log("📝 提示词:", prompt);
  
  // ✅ 使用 wan2.5-i2i-preview 的请求格式（性价比高，支持主体一致性编辑）
  const payload = {
    model: "wan2.5-i2i-preview",  // ✅ 通义万相2.5 - 0.20元/张，50张免费
    input: {
      messages: [
        {
          role: "user",
          content: [
            {
              image: imageUrl  // ✅ 输入图像 URL
            },
            {
              text: prompt  // ✅ 编辑指令（描述期望的动作和场景）
            }
          ]
        }
      ]
    },
    parameters: {
      n: 1,  // 生成 1 张图片
      negative_prompt: `换脸、改变面部、不同的人、改变年龄、改变性别、面部不一致、完全替换背景、移除原有背景、背景完全改变、低分辨率、模糊、错误、最差质量、低质量、残缺、多余的手指、比例不良、卡通、动漫、多人物、${getAIImagePrompt().negativePrompt}`,
      prompt_extend: false,  // ✅ 关闭提示词改写，避免 AI 自作主张
      watermark: false,  // 不添加水印
      size: "1024*1024"  // 输出尺寸
    }
  };
  
  try {
    const res = await requestJson(
      DASHSCOPE_API_URL,
      {
        "Authorization": `Bearer ${DASHSCOPE_API_KEY}`,
        "Content-Type": "application/json"
      },
      payload
    );
    
    console.log("📥 API 响应:", JSON.stringify(res));
    return res;
  } catch (e) {
    console.error("❌ API 调用失败:", e);
    throw e;
  }
}

/**
 * 兜底：调用通义千问图像编辑（非 max）以支持 Base64 输入
 * 当 wan2.5 因 URL 不可达而失败时使用
 */
async function callQwenImageEditAPI(imageBase64, prompt) {
  console.log("🛟 兜底调用通义千问图像编辑 API (qwen-image-edit)");
  console.log("📷 输入图片: Base64 编码（已转换）");
  console.log("📝 提示词:", prompt);

  const payload = {
    model: "qwen-image-edit",
    input: {
      messages: [
        {
          role: "user",
          content: [
            {
              image: imageBase64
            },
            {
              text: prompt
            }
          ]
        }
      ]
    },
    parameters: {
      n: 1,
      negative_prompt: `换脸、改变面部、不同的人、改变年龄、改变性别、面部不一致、完全替换背景、移除原有背景、背景完全改变、低分辨率、模糊、错误、最差质量、低质量、残缺、多余的手指、比例不良、卡通、动漫、多人物、${getAIImagePrompt().negativePrompt}`,
      prompt_extend: false,  // ✅ 关闭提示词改写，避免 AI 自作主张
      watermark: false,
      size: "1024*1024"
    }
  };

  const res = await requestJson(
    DASHSCOPE_API_URL,
    {
      "Authorization": `Bearer ${DASHSCOPE_API_KEY}`,
      "Content-Type": "application/json"
    },
    payload
  );

  console.log("📥 qwen-image-edit 响应:", JSON.stringify(res));
  return res;
}

/**
 * 云函数入口
 */
exports.main = async (event, context) => {
  console.log("🚀 [generateNewYearImage] 云函数启动");
  console.log("📝 输入参数:", event);
  
  const { imageUrl, scene = "moments", target = "grandparents" } = event || {};
  
  // 1. 验证输入
  if (!imageUrl) {
    return {
      success: false,
      reason: "missing_image_url",
      message: "请先上传图片"
    };
  }
  
  // 2. 检查 API Key 配置
  if (!DASHSCOPE_API_KEY) {
    console.warn("⚠️ DASHSCOPE_API_KEY 未配置");
    return {
      success: false,
      reason: "api_key_not_configured",
      message: "AI 功能未配置，请联系管理员"
    };
  }
  
  try {
    // 3. 下载图片并转为 Base64（用于兜底模型）
    console.log("📥 下载图片并转为 Base64...");
    const imageBase64 = await downloadImageAsBase64(imageUrl);
    
    // 4. 构建提示词
    const prompt = buildPrompt(scene, target);
    
    // 5. 先调用通义万相2.5图像编辑 API（使用 URL）
    let apiRes = await callWanx25ImageEditAPI(imageUrl, prompt);
    const apiMessage = apiRes?.message || "";
    const isUrlError = apiRes?.code === "InvalidParameter" && apiMessage.includes("url error");
    if (isUrlError) {
      console.warn("⚠️ wan2.5 URL 访问失败，尝试兜底模型 qwen-image-edit");
      apiRes = await callQwenImageEditAPI(imageBase64, prompt);
    }
    
    // 6. 处理响应（同步接口，直接返回结果）
    if (apiRes.output && apiRes.output.choices && apiRes.output.choices.length > 0) {
      const choice = apiRes.output.choices[0];
      const content = choice.message?.content;
      
      if (content && content.length > 0 && content[0].image) {
        const generatedImageUrl = content[0].image;
        console.log("✅ 生成成功:", generatedImageUrl);
        return {
          success: true,
          imageUrl: generatedImageUrl,
          requestId: apiRes.request_id,
          usage: apiRes.usage
        };
      } else {
        console.error("❌ 响应中未找到图片 URL:", apiRes);
        return {
          success: false,
          reason: "no_image_in_response",
          message: "生成失败，未返回图片"
        };
      }
    } else if (apiRes.code && apiRes.code !== "Success") {
      // API 返回错误
      console.error("❌ API 错误:", apiRes);
      return {
        success: false,
        reason: "api_error",
        message: apiRes.message || "生成失败，请重试",
        code: apiRes.code
      };
    } else {
      // 未知响应格式
      console.error("❌ 未知响应格式:", apiRes);
      return {
        success: false,
        reason: "unknown_response",
        message: "生成失败，请重试"
      };
    }
  } catch (e) {
    console.error("❌ 生成失败:", e);
    return {
      success: false,
      reason: "generation_failed",
      message: e.message || "生成失败，请重试"
    };
  }
};
