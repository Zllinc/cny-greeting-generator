/**
 * 生肖配置文件（云函数内置）
 */

const ZODIAC_CONFIG = {
  name: "马",
  nameEn: "Horse",
  year: 2026,
  emoji: "🐴",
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
  visual: {
    primaryColor: "#d81e06",
    accentColor: "#ffd700",
    loading: {
      icon: "data:image/svg+xml;utf8,<svg viewBox=\"0 0 1152 1024\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M1151.88 153.2a63.5 63.5 0 0 0-17.18-43.6c-7.56-8-17.16-18.24-27.38-29 22.12-13.68 39-34.98 44.36-61.32a16.16 16.16 0 0 0-12.78-18.98 16 16 0 0 0-3.08-0.3h-240a256 256 0 0 0-256 256H320a192 192 0 0 0-131.12 332.24l-51.24 136.72a128 128 0 0 0-4.32 76l49.7 198.82A32 32 0 0 0 214 1024h132a32 32 0 0 0 31.04-39.76l-52.66-210.52L372 646.54l268 44.62V992a32 32 0 0 0 32 32h128a32 32 0 0 0 32-32V636.44A222.98 222.98 0 0 0 896 480c0-0.44-0.14-0.84-0.16-1.28V448l0.16-64a2.3 2.3 0 0 1-0.16 0.82v-111.04h0.16l31.86 14.22 37.8 75.4a64 64 0 0 0 80.98 30.74l65.1-26A64 64 0 0 0 1152 308.62z m-128 38.8a32 32 0 1 1 32-32 32 32 0 0 1-32.02 32z\" opacity=\".4\" fill=\"%23d81e06\"/><path d=\"M0 496v112a32 32 0 0 0 32 32h32a32 32 0 0 0 32-32v-112a79.86 79.86 0 0 1 32.72-64.52A191.3 191.3 0 0 1 176.9 320H176a176 176 0 0 0-176 176zM1023.86 128a32 32 0 1 0 32 32 32 32 0 0 0-32-32z\" fill=\"%23d81e06\"/></svg>",
      text: "马不停蹄生成中..."
    }
  },
  copyTemplates: {
    formal: [
      "{zodiac}年吉祥！祝您龙马精神、福寿安康，{blessing}～",
      "给您拜年啦！愿您{zodiac}年{blessing}、平安喜乐、万马奔腾！",
      "{zodiac}年新春，向您问好！祝您笑口常开、{blessing}。"
    ],
    warm: [
      "{zodiac}年快乐！天气冷了要记得保暖，愿您{zodiac}年舒心如意。",
      "{zodiac}年新春，愿您每天都有好心情，吃得香、睡得好、龙马精神！",
      "给您拜年啦～有空我一定回家看您，祝您{zodiac}年福寿双全！"
    ],
    light: [
      "{zodiac}年大吉！祝您健康\"{blessing}\"，快乐\"{blessing}\"～",
      "给您拜年啦！愿好运像马蹄声一样，哒哒哒地来～",
      "{zodiac}年快乐！祝您每天都笑哈哈，福气\"{blessing}\"。"
    ]
  },
  aiPrompts: {
    copyGeneration: {
      zodiacRequirement: "**必须融入{zodiac}年元素**：{blessings}等{zodiac}年祝福语",
      yearContext: "可以结合当前时间（{year}年春节）、生肖（{zodiac}年）等元素",
      creativeTip: "**{zodiac}年意象要自然融入，不要生硬堆砌**"
    },
    imageGeneration: {
      zodiacElements: `{zodiac}年元素：小{zodiac}剪纸贴纸、{zodiac}蹄印装饰、金色小{zodiac}挂饰、"{blessing}"书法字`,
      atmosphereElements: `可以在画面角落或适当位置添加小标签/书法字，写上"{zodiac}年大吉"、"{blessing}"、"一马当先"等祝福语`,
      negativePrompt: "{zodiac}年元素过多、过度装饰"
    }
  },
  fallbackCopies: [
    { id: "safe_default", style: "safe", text: "{zodiac}年大吉！祝您{blessing}、龙马精神！" },
    { id: "warm_default", style: "warm", text: "{zodiac}年新春，愿您一马当先、平安喜乐！" },
    { id: "light_default", style: "light", text: "{zodiac}年到！祝您{blessing}、福星高照～" }
  ],
  ui: {
    appTitle: "春节拜年内容工厂",
    heroTitle: "春节拜年内容工厂",
    heroBadge: "{zodiac}年限定",
    shareTitle: "{emoji} 春节拜年内容工厂 - {blessing}，一键生成拜年祝福！",
    loadingText: "{emoji} {loadingText}"
  }
};

function replacePlaceholders(template, vars = {}) {
  let result = template;
  Object.keys(vars).forEach((key) => {
    const regex = new RegExp(`\\{${key}\\}`, "g");
    result = result.replace(regex, vars[key]);
  });
  return result;
}

function getRandomBlessing() {
  const blessings = ZODIAC_CONFIG.blessings;
  return blessings[Math.floor(Math.random() * blessings.length)];
}

function getAllBlessings() {
  return ZODIAC_CONFIG.blessings.join("、");
}

function generateCopy(type, index = 0) {
  const templates = ZODIAC_CONFIG.copyTemplates[type] || ZODIAC_CONFIG.copyTemplates.formal;
  const template = templates[index] || templates[0];
  return replacePlaceholders(template, {
    zodiac: ZODIAC_CONFIG.name,
    blessing: getRandomBlessing(),
    year: ZODIAC_CONFIG.year
  });
}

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

function getFallbackCopies() {
  return ZODIAC_CONFIG.fallbackCopies.map((copy) => ({
    ...copy,
    text: replacePlaceholders(copy.text, {
      zodiac: ZODIAC_CONFIG.name,
      blessing: getRandomBlessing()
    })
  }));
}

function getUIText(key) {
  const template = ZODIAC_CONFIG.ui[key] || "";
  return replacePlaceholders(template, {
    zodiac: ZODIAC_CONFIG.name,
    emoji: ZODIAC_CONFIG.emoji,
    blessing: getRandomBlessing(),
    loadingText: ZODIAC_CONFIG.visual.loading.text
  });
}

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


