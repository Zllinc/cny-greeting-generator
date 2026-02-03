/**
 * 云函数：获取模板列表
 * 
 * 用途：返回可用的海报/头像模板列表（支持热更新）
 * 
 * 调用示例：
 * wx.cloud.callFunction({
 *   name: 'getTemplateList',
 *   data: {}
 * }).then(res => {
 *   console.log(res.result.templates);
 * })
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 示例模板列表（实际可从云数据库或云存储读取）
const TEMPLATES = [
  {
    id: 'papercut_01',
    name: '国潮剪纸-福',
    group: 'papercut',
    thumbnail: 'cloud://xxx.png',
    layers: {
      background: 'cloud://xxx-bg.png',
      decoration: 'cloud://xxx-deco.png'
    }
  },
  {
    id: 'chinese_01',
    name: '新中式-祥云',
    group: 'chinese',
    thumbnail: 'cloud://xxx.png',
    layers: {
      background: 'cloud://xxx-bg.png',
      decoration: 'cloud://xxx-deco.png'
    }
  },
  {
    id: 'pixel_01',
    name: '像素喜庆-灯笼',
    group: 'pixel',
    thumbnail: 'cloud://xxx.png',
    layers: {
      background: 'cloud://xxx-bg.png',
      decoration: 'cloud://xxx-deco.png'
    }
  }
]

exports.main = async (event, context) => {
  return {
    success: true,
    templates: TEMPLATES
  }
}

