const { getUIText } = require("./config/zodiac");

App({
  globalData: {
    version: "0.1.0",
    // ✅ 从配置文件获取生肖相关文案
    zodiacUI: {
      appTitle: getUIText("appTitle"),
      heroTitle: getUIText("heroTitle"),
      heroBadge: getUIText("heroBadge"),
      shareTitle: getUIText("shareTitle")
    }
  },
  onLaunch() {
    // 云开发初始化：默认使用当前云环境
    if (wx.cloud) {
      wx.cloud.init({
        env: "cloud1-9ge3zxvo98f0919b",
        traceUser: true
      });
    }
    
    // ✅ 动态设置导航栏标题（从生肖配置读取）
    wx.setNavigationBarTitle({
      title: this.globalData.zodiacUI.appTitle
    });
  }
});


