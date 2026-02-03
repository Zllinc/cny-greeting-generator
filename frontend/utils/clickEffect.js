/**
 * 按钮点击动效工具
 * 点击时显示马年元素（emoji/图标），若隐若现，可叠加，逐渐消失
 */

const { ZODIAC_CONFIG } = require("../config/zodiac");

/**
 * 触发点击动效（需要在页面中调用，传入页面实例）
 * @param {Object} pageInstance - 页面实例（this）
 * @param {Object} event - 点击事件对象（用于获取点击位置）
 * @param {string} icon - 显示的图标（默认使用马年emoji）
 * @param {number} duration - 动画持续时间（ms，默认2000）
 */
function triggerClickEffect(pageInstance, event, icon = ZODIAC_CONFIG.emoji, duration = 1500) {
  if (!pageInstance || !pageInstance.setData) {
    console.warn("⚠️ [clickEffect] pageInstance 无效");
    return;
  }
  
  // 获取点击位置（优先使用触摸点位置）
  let x = 0;
  let y = 0;
  
  // 方法1：从触摸事件获取
  if (event?.touches && event.touches.length > 0) {
    x = event.touches[0].clientX || 0;
    y = event.touches[0].clientY || 0;
  } else if (event?.detail?.x !== undefined && event?.detail?.y !== undefined) {
    x = event.detail.x;
    y = event.detail.y;
  } else if (event?.currentTarget) {
    // 方法2：从按钮元素获取位置
    const query = wx.createSelectorQuery().in(pageInstance);
    query.selectViewport().scrollOffset();
    query.selectAll('.btn, .entry, .target-item, .btn-upload, .generate-btn').boundingClientRect((rects) => {
      const target = event.currentTarget;
      // 尝试找到匹配的元素
      if (rects && rects.length > 0) {
        // 使用第一个匹配的元素中心点（简化处理）
        const rect = Array.isArray(rects) ? rects[0] : rects;
        if (rect) {
          x = rect.left + rect.width / 2;
          y = rect.top + rect.height / 2;
          addEffect(pageInstance, x, y, icon, duration);
        } else {
          // 如果找不到，使用屏幕中心
          const systemInfo = wx.getSystemInfoSync();
          addEffect(pageInstance, systemInfo.windowWidth / 2, systemInfo.windowHeight / 2, icon, duration);
        }
      } else {
        // 如果找不到，使用屏幕中心
        const systemInfo = wx.getSystemInfoSync();
        addEffect(pageInstance, systemInfo.windowWidth / 2, systemInfo.windowHeight / 2, icon, duration);
      }
    }).exec();
    return;
  }
  
  // 如果还是没有位置，使用屏幕中心
  if (!x || !y) {
    const systemInfo = wx.getSystemInfoSync();
    x = systemInfo.windowWidth / 2;
    y = systemInfo.windowHeight / 2;
  }
  
  addEffect(pageInstance, x, y, icon, duration);
}

function addEffect(pageInstance, x, y, icon, duration) {
  // 获取当前动效列表
  const currentEffects = pageInstance.data.clickEffects || [];
  
  // 创建动效元素
  const id = `click-effect-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const effect = {
    id,
    icon,
    x: x || 200, // 默认位置
    y: y || 200,
    createdAt: Date.now(),
    duration
  };
  
  // 添加到列表
  const newEffects = [...currentEffects, effect];
  pageInstance.setData({ clickEffects: newEffects });
  
  // 自动清理（延迟删除，让动画播放完）
  setTimeout(() => {
    const remaining = (pageInstance.data.clickEffects || []).filter(e => e.id !== id);
    pageInstance.setData({ clickEffects: remaining });
  }, duration);
}

module.exports = {
  triggerClickEffect
};

