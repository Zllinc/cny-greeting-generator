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
    },
    // ✅ 分享封面图配置（从云数据库动态获取，支持在线修改）
    shareCoverFileID: "" // 在 onLaunch 中从云函数获取
  },
  async onLaunch() {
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

    // ✅ 从云数据库获取分享封面图配置（支持在线修改，无需重新编译）
    this.loadShareCoverConfig();
  },
  async loadShareCoverConfig() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'getShareCoverConfig'
      });
      
      if (res.result && res.result.success && res.result.fileID) {
        this.globalData.shareCoverFileID = res.result.fileID;
        console.log('✅ [app] 分享封面配置加载成功:', res.result.fileID);
      } else {
        console.log('ℹ️ [app] 未配置分享封面，将使用 Canvas 生成');
      }
    } catch (error) {
      console.warn('⚠️ [app] 获取分享封面配置失败，使用 Canvas 生成:', error);
      // 降级方案：使用 Canvas 生成
    }
  }
});


