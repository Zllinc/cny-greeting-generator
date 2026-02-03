/**
 * 轻量埋点封装：
 * - 优先使用 wx.reportAnalytics（需在微信公众平台配置“数据分析-自定义分析”）
 * - 未配置时降级 console，方便本地调试
 */
function track(eventName, payload) {
  const data = payload || {};
  try {
    if (typeof wx.reportAnalytics === "function") {
      wx.reportAnalytics(eventName, data);
      return;
    }
  } catch (e) {
    // ignore
  }
  // eslint-disable-next-line no-console
  console.log("[track]", eventName, data);
}

module.exports = { track };


