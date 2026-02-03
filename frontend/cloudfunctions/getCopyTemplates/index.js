/**
 * 云函数：获取文案模板
 * 
 * 用途：返回指定场景+对象的文案模板（3 条：稳妥/温暖/轻松）
 * 
 * 调用示例：
 * wx.cloud.callFunction({
 *   name: 'getCopyTemplates',
 *   data: {
 *     scene: 'moments',
 *     target: 'grandparents'
 *   }
 * }).then(res => {
 *   console.log(res.result.copies); // [{ id, style, text }, ...]
 * })
 */

// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 简化版文案库（实际可从云数据库读取）
const COPY_BANK = {
  moments_grandparents: [
    { id: 'safe_1', style: 'safe', text: '爷爷奶奶新年好！祝您身体健康、万事如意！天冷了注意保暖，有空我回家看您！' },
    { id: 'warm_1', style: 'warm', text: '爷爷奶奶，又是一年春节到，最想念的还是您。祝您笑口常开，福寿安康！' },
    { id: 'light_1', style: 'light', text: '爷爷奶奶过年好呀～这一年我又长大了一点点，您可千万别老哦！祝您越活越年轻！' }
  ],
  moments_aunt_uncle: [
    { id: 'safe_2', style: 'safe', text: '叔叔阿姨新年快乐！祝您工作顺利、阖家幸福！新的一年一起加油！' },
    { id: 'warm_2', style: 'warm', text: '叔叔阿姨，感谢这一年的照顾！祝您新年心想事成、笑口常开！' },
    { id: 'light_2', style: 'light', text: '叔叔阿姨新年好～祝您龙年大吉、事事顺心，咱们一起发发发！' }
  ],
  // ... 其他组合可按需扩展
}

// 云函数入口函数
exports.main = async (event, context) => {
  const { scene, target } = event
  const key = `${scene}_${target}`
  
  const copies = COPY_BANK[key] || [
    { id: 'default_1', style: 'safe', text: '新年快乐！祝您身体健康、万事如意！' },
    { id: 'default_2', style: 'warm', text: '新年好！祝您心想事成、阖家幸福！' },
    { id: 'default_3', style: 'light', text: '过年好～祝您龙年大吉、好运连连！' }
  ]

  return {
    success: true,
    copies
  }
}

