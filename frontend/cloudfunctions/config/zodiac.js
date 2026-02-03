/**
 * 生肖配置文件（云函数专用副本）
 *
 * 说明：
 * - 云函数部署时只会打包 cloudfunctions 目录
 * - 因此需要在这里保留一份配置，避免 require 失败
 */

// 当前年份的生肖配置
const ZODIAC_CONFIG = {
  // ========== 基础信息 ==========
  name: "马", // 生肖名称（中文）
  nameEn: "Horse", // 生肖名称（英文）
  year: 2026, // 年份（2026年1月29日 - 2027年2月16日）
  emoji: "🐴", // 生肖 emoji

  // ========== 祝福语词库 ==========
  // 用于文案生成、海报文字等场景
  blessings: [
    "马到成功",
    "一马当先",
    "万马奔腾",
    "龙马精神",
    "快马加鞭",
    "马年大吉",
    "马年吉祥",
    "一马平川",
    "马到功成",
    "马力全开",
    "马不停蹄"
  ],

  // ========== 视觉元素 ==========
  visual: {
    // 主题色（可选，暂未使用）
    primaryColor: "#d81e06", // 马年：红色
    accentColor: "#ffd700", // 马年：金色

    // Loading 动画配置
    loading: {
      icon: "data:image/svg+xml;utf8,<svg viewBox=\"0 0 1152 1024\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M1151.88 153.2a63.5 63.5 0 0 0-17.18-43.6c-7.56-8-17.16-18.24-27.38-29 22.12-13.68 39-34.98 44.36-61.32a16.16 16.16 0 0 0-12.78-18.98 16 16 0 0 0-3.08-0.3h-240a256 256 0 0 0-256 256H320a192 192 0 0 0-131.12 332.24l-51.24 136.72a128 128 0 0 0-4.32 76l49.7 198.82A32 32 0 0 0 214 1024h132a32 32 0 0 0 31.04-39.76l-52.66-210.52L372 646.54l268 44.62V992a32 32 0 0 0 32 32h128a32 32 0 0 0 32-32V636.44A222.98 222.98 0 0 0 896 480c0-0.44-0.14-0.84-0.16-1.28V448l0.16-64a2.3 2.3 0 0 1-0.16 0.82v-111.04h0.16l31.86 14.22 37.8 75.4a64 64 0 0 0 80.98 30.74l65.1-26A64 64 0 0 0 1152 308.62z m-128 38.8a32 32 0 1 1 32-32 32 32 0 0 1-32.02 32z\" opacity=\".4\" fill=\"%23d81e06\"/><path d=\"M0 496v112a32 32 0 0 0 32 32h32a32 32 0 0 0 32-32v-112a79.86 79.86 0 0 1 32.72-64.52A191.3 191.3 0 0 1 176.9 320H176a176 176 0 0 0-176 176zM1023.86 128a32 32 0 1 0 32 32 32 32 0 0 0-32-32z\" fill=\"%23d81e06\"/></svg>",
      text: "马不停蹄生成中..." // Loading 文案
    }
  },

  // ========== 文案模板 ==========
  // 用于 AI 提示词和本地文案生成
  copyTemplates: {
    // 正式场合（稳妥款）
    formal: [
      "{zodiac}年吉祥！祝您龙马精神、福寿安康，{blessing}～",
      "给您拜年啦！愿您{zodiac}年{blessing}、平安喜乐、万马奔腾！",
      "{zodiac}年新春，向您问好！祝您笑口常开、{blessing}。"
    ],
    // 温暖场合（温暖款）
    warm: [
      "{zodiac}年快乐！天气冷了要记得保暖，愿您{zodiac}年舒心如意。",
      "{zodiac}年新春，愿您每天都有好心情，吃得香、睡得好、龙马精神！",
      "给您拜年啦～有空我一定回家看您，祝您{zodiac}年福寿双全！"
    ],
    // 轻松场合（轻松款）
    light: [
      "{zodiac}年大吉！祝您健康\"{blessing}\"，快乐\"{blessing}\"～",
      "给您拜年啦！愿好运像马蹄声一样，哒哒哒地来～",
      "{zodiac}年快乐！祝您每天都笑哈哈，福气\"{blessing}\"。"
    ]
  },

  // ========== AI 提示词配置 ==========
  aiPrompts: {
    // 文案生成提示词
    copyGeneration: {
      zodiacRequirement: "**必须融入{zodiac}年元素**：{blessings}等{zodiac}年祝福语",
      yearContext: "可以结合当前时间（{year}年春节）、生肖（{zodiac}年）等元素",
      creativeTip: "**{zodiac}年意象要自然融入，不要生硬堆砌**"
    },

    // 图片生成提示词
    imageGeneration: {
      zodiacElements: `{zodiac}年元素：小{zodiac}剪纸贴纸、{zodiac}蹄印装饰、金色小{zodiac}挂饰、"{blessing}"书法字`,
      atmosphereElements: `可以在画面角落或适当位置添加小标签/书法字，写上"{zodiac}年大吉"、"{blessing}"、"一马当先"等祝福语`,
      negativePrompt: "{zodiac}年元素过多、过度装饰"
    }
  },

  // ========== 兜底文案（AI 失败时使用）==========
  fallbackCopies: [
    { id: "safe_default", style: "safe", text: "{zodiac}年大吉！祝您{blessing}、龙马精神！" },
    { id: "warm_default", style: "warm", text: "{zodiac}年新春，愿您一马当先、平安喜乐！" },
    { id: "light_default", style: "light", text: "{zodiac}年到！祝您{blessing}、福星高照～" }
  ],

  // ========== 界面文案 ==========
  ui: {
    appTitle: "春节拜年内容工厂",
    heroTitle: "春节拜年内容工厂",
    heroBadge: "{zodiac}年限定",
    shareTitle: "{emoji} 春节拜年内容工厂 - {blessing}，一键生成拜年祝福！",
    loadingText: "{emoji} {loadingText}"
  }
};

// ========== 工具函数 ==========

/**
 * 替换模板中的占位符
 * @param {string} template - 模板字符串
 * @param {object} vars - 变量对象
 * @returns {string} 替换后的字符串
 */
function replacePlaceholders(template, vars = {}) {
  let result = template;
  Object.keys(vars).forEach((key) => {
    const regex = new RegExp(`\\{${key}\\}`, "g");
    result = result.replace(regex, vars[key]);
  });
  return result;
}

/**
 * 获取随机祝福语
 * @returns {string} 随机祝福语
 */
function getRandomBlessing() {
  const blessings = ZODIAC_CONFIG.blessings;
  return blessings[Math.floor(Math.random() * blessings.length)];
}

/**
 * 获取所有祝福语（用于 AI 提示词）
 * @returns {string} 逗号分隔的祝福语列表
 */
function getAllBlessings() {
  return ZODIAC_CONFIG.blessings.join("、");
}

/**
 * 生成文案（根据模板）
 * @param {string} type - 文案类型：formal/warm/light
 * @param {number} index - 模板索引（0-2）
 * @returns {string} 生成的文案
 */
function generateCopy(type, index = 0) {
  const templates = ZODIAC_CONFIG.copyTemplates[type] || ZODIAC_CONFIG.copyTemplates.formal;
  const template = templates[index] || templates[0];
  return replacePlaceholders(template, {
    zodiac: ZODIAC_CONFIG.name,
    blessing: getRandomBlessing(),
    year: ZODIAC_CONFIG.year
  });
}

/**
 * 获取 AI 文案生成提示词
 * @returns {string} AI 提示词片段
 */
function getAICopyPrompt() {
  const prompts = ZODIAC_CONFIG.aiPrompts.copyGeneration;
  return {
    zodiacRequirement: replacePlaceholders(prompts.zodiacRequirement, {
      zodiac: ZODIAC_CONFIG.name,
      blessings: getAllBlessings()
    }),
    yearContext: replacePlaceholders(prompts.yearContext, {
      year: ZODIAC_CONFIG.year,
      zodiac: ZODIAC_CONFIG.name
    }),
    creativeTip: replacePlaceholders(prompts.creativeTip, {
      zodiac: ZODIAC_CONFIG.name
    })
  };
}

/**
 * 获取 AI 图片生成提示词
 * @returns {object} AI 提示词片段
 */
function getAIImagePrompt() {
  const prompts = ZODIAC_CONFIG.aiPrompts.imageGeneration;
  return {
    zodiacElements: replacePlaceholders(prompts.zodiacElements, {
      zodiac: ZODIAC_CONFIG.name,
      blessing: getRandomBlessing()
    }),
    atmosphereElements: replacePlaceholders(prompts.atmosphereElements, {
      zodiac: ZODIAC_CONFIG.name,
      blessing: getRandomBlessing()
    }),
    negativePrompt: replacePlaceholders(prompts.negativePrompt, {
      zodiac: ZODIAC_CONFIG.name
    })
  };
}

/**
 * 获取兜底文案
 * @returns {array} 兜底文案数组
 */
function getFallbackCopies() {
  return ZODIAC_CONFIG.fallbackCopies.map((copy) => ({
    ...copy,
    text: replacePlaceholders(copy.text, {
      zodiac: ZODIAC_CONFIG.name,
      blessing: getRandomBlessing()
    })
  }));
}

/**
 * 获取界面文案
 * @param {string} key - 文案 key
 * @returns {string} 界面文案
 */
function getUIText(key) {
  const template = ZODIAC_CONFIG.ui[key] || "";
  return replacePlaceholders(template, {
    zodiac: ZODIAC_CONFIG.name,
    emoji: ZODIAC_CONFIG.emoji,
    blessing: getRandomBlessing(),
    loadingText: ZODIAC_CONFIG.visual.loading.text
  });
}

// ========== 导出 ==========
module.exports = {
  ZODIAC_CONFIG,
  getRandomBlessing,
  getAllBlessings,
  generateCopy,
  getAICopyPrompt,
  getAIImagePrompt,
  getFallbackCopies,
  getUIText,
  replacePlaceholders
};

