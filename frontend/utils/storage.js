const KEY = {
  lastGeneration: "last_generation",
  history: "generation_history",
  shareRewardPending: "share_reward_pending"
};

function get(key, fallback) {
  try {
    const v = wx.getStorageSync(key);
    return v === "" || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

function set(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (e) {
    // ignore
  }
}

module.exports = { KEY, get, set };


