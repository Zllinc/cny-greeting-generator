const { CopyStyle } = require("../utils/enum");
const { ZODIAC_CONFIG, getRandomBlessing } = require("../config/zodiac");

/**
 * MVP 文案库：模板化 + 变量槽位 + 规则过滤
 * - 按 (scene, target, style) 出 3 条固定差异化文案
 * - 后续可接入后端/云函数进行热更新或 A/B
 * - ✅ 已解耦生肖元素，从 config/zodiac.js 读取
 */

// ✅ 生肖变量（从配置文件读取）
const Z = ZODIAC_CONFIG.name; // 生肖名称：马
const B1 = ZODIAC_CONFIG.blessings[0]; // 第一个祝福语：马到成功
const B2 = ZODIAC_CONFIG.blessings[1]; // 第二个祝福语：一马当先
const B3 = ZODIAC_CONFIG.blessings[2]; // 第三个祝福语：万马奔腾

const copyBank = {
  grandparents: {
    [CopyStyle.safe]: [
      `爷爷奶奶${Z}年吉祥！祝您龙马精神、福寿安康，${B1}～`,
      `给您拜年啦！愿您${Z}年${B2}、平安喜乐、${B3}！`,
      `${Z}年新春，向您问好！祝您笑口常开、快马加鞭奔幸福。`
    ],
    [CopyStyle.warm]: [
      `爷爷奶奶，${Z}年快乐！天气冷了要记得保暖，愿您${Z}年舒心如意。`,
      `${Z}年新春，愿您每天都有好心情，吃得香、睡得好、龙马精神！`,
      `给您拜年啦～有空我一定回家看您，祝您${Z}年福寿双全！`
    ],
    [CopyStyle.light]: [
      `爷爷奶奶${Z}年大吉！祝您健康"马力全开"，快乐"${B2}"～`,
      `给您拜年啦！愿好运像马蹄声一样，哒哒哒地来～`,
      `${Z}年快乐！祝您每天都笑哈哈，福气"马到功成"。`
    ]
  },
  aunt_uncle: {
    [CopyStyle.safe]: [
      `叔叔阿姨${Z}年好！祝您阖家幸福、${B1}、龙马精神！`,
      `给您拜年啦！愿您${Z}年一马平川、心想事成。`,
      `${Z}年快乐！祝您喜乐安康、快马加鞭奔幸福。`
    ],
    [CopyStyle.warm]: [
      `叔叔阿姨${Z}年快乐～愿您${Z}年工作顺心，生活更甜蜜。`,
      `给您拜年啦！祝您家里热热闹闹，日子${B2}越过越红火。`,
      `${Z}年新春，愿您平安喜乐，所有愿望都能${B1}。`
    ],
    [CopyStyle.light]: [
      `叔叔阿姨${Z}年大吉！祝好运"快马加鞭"，幸福"${B2}"～`,
      `给您拜年啦！愿快乐像马蹄声一样，哒哒哒地响～`,
      `${Z}年到！祝您喜气"马力全开"，福气"${B3}"。`
    ]
  },
  teacher_leader: {
    [CopyStyle.safe]: [
      `${Z}年好！感谢您的指导与帮助，祝您${Z}年快乐、工作顺利、${B1}！`,
      `给您拜年啦！愿您${Z}年平安顺遂、事业${B2}。`,
      `恭祝${Z}年新春！愿您诸事顺意、龙马精神。`
    ],
    [CopyStyle.warm]: [
      `${Z}年快乐！感谢您一直以来的关照，祝您${Z}年顺心如意、收获满满。`,
      `给您拜年啦～愿您忙有所值，闲有所乐，${Z}年生活与事业都一马平川。`,
      `${Z}年新春到，向您致谢并送上祝福：愿您平安喜乐、${B1}。`
    ],
    [CopyStyle.light]: [
      `${Z}年快乐！祝您灵感不断、好事连连，KPI 全都"快马加鞭"拿下～`,
      `给您拜年啦！愿好运"${B3}"上门，惊喜一个接一个～`,
      `${Z}年新春快乐！祝您"${B2}"，一路开挂～`
    ]
  },
  partner_parents: {
    [CopyStyle.safe]: [
      `叔叔阿姨${Z}年好！祝您龙马精神、阖家幸福、${B1}！`,
      `给您拜年啦！愿您${Z}年平安顺遂、笑口常开。`,
      `${Z}年快乐！祝您福气满满、${B2}。`
    ],
    [CopyStyle.warm]: [
      `叔叔阿姨${Z}年快乐～祝您${Z}年一切顺心，生活更舒坦、更开心。`,
      `给您拜年啦！愿您每天都有好心情，家里一直温暖热闹。`,
      `${Z}年新春到，向您问好：愿您平安喜乐，马到功成。`
    ],
    [CopyStyle.light]: [
      `叔叔阿姨${Z}年大吉！祝您好运"快马加鞭"，幸福"马力全开"～`,
      `给您拜年啦！愿喜事像马蹄声一样，来得又快又多～`,
      `${Z}年快乐！祝您天天乐呵呵，福气"${B3}"。`
    ]
  }
};

// MVP 敏感/冒犯过滤（可扩展）
const forbiddenKeywords = [
  "催婚",
  "体重",
  "年龄",
  "工资",
  "收入",
  "生病",
  "政治",
  "低俗"
];

function isForbidden(text) {
  return forbiddenKeywords.some((k) => text.includes(k));
}

function pick3(target) {
  const t = copyBank[target] || copyBank.grandparents;
  const safe = t[CopyStyle.safe] || [];
  const warm = t[CopyStyle.warm] || [];
  const light = t[CopyStyle.light] || [];
  const out = [
    { style: CopyStyle.safe, text: safe[0] || "新年快乐，万事顺意！" },
    { style: CopyStyle.warm, text: warm[0] || "新的一年，愿你平安喜乐～" },
    { style: CopyStyle.light, text: light[0] || "新春快乐，福气满满～" }
  ];
  // 过滤命中则回退 safe
  return out.map((c) => (isForbidden(c.text) ? { style: CopyStyle.safe, text: safe[0] } : c));
}

module.exports = { pick3 };


