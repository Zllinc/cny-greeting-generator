// AI 图片生成配额：云数据库按 openid 记账（通过云函数）
// 规则（服务端也有同样常量）：
// - 每日基础免费：1 次
// - 每日分享奖励：+1 次（每天最多领取 1 次）

const CACHE_MS = 3000;
let _cache = null;
let _cacheAt = 0;

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fallbackQuota() {
  return { used: 0, total: 1, remaining: 1, shareBonusGranted: false, day: todayKey() };
}

function setCache(quota) {
  _cache = quota;
  _cacheAt = Date.now();
  return quota;
}

function getQuotaText(q) {
  const qq = q || _cache || fallbackQuota();
  return `今日剩余 ${qq.remaining}/${qq.total}`;
}

async function fetchQuota(force = false) {
  if (!force && _cache && Date.now() - _cacheAt < CACHE_MS) return _cache;
  if (!wx.cloud || !wx.cloud.callFunction) return _cache || fallbackQuota();

  try {
    const res = await wx.cloud.callFunction({ name: "aiQuotaGet" });
    const quota = res?.result?.quota;
    if (res?.result?.success && quota) return setCache(quota);
    return _cache || fallbackQuota();
  } catch (e) {
    return _cache || fallbackQuota();
  }
}

async function consumeOnce() {
  if (!wx.cloud || !wx.cloud.callFunction) return { success: false, reason: "cloud_not_available" };
  const res = await wx.cloud.callFunction({ name: "aiQuotaConsume" });
  if (res?.result?.success && res?.result?.quota) {
    setCache(res.result.quota);
    return { success: true, quota: res.result.quota };
  }
  if (res?.result?.reason === "quota_exhausted") {
    if (res?.result?.quota) setCache(res.result.quota);
    return { success: false, reason: "quota_exhausted", quota: res?.result?.quota || _cache || fallbackQuota() };
  }
  return { success: false, reason: "unknown", error: res?.result?.error };
}

async function grantShareBonusOnce() {
  if (!wx.cloud || !wx.cloud.callFunction) return { success: false, reason: "cloud_not_available" };
  const res = await wx.cloud.callFunction({ name: "aiQuotaGrantShare" });
  if (res?.result?.success && res?.result?.quota) {
    setCache(res.result.quota);
    return { success: true, granted: !!res.result.granted, quota: res.result.quota };
  }
  return { success: false, reason: "unknown", error: res?.result?.error };
}

module.exports = {
  fetchQuota,
  consumeOnce,
  grantShareBonusOnce,
  getQuotaText
};


