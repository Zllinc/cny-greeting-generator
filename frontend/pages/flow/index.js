const { track } = require("../../utils/analytics");
const { KEY, set } = require("../../utils/storage");
const { triggerClickEffect } = require("../../utils/clickEffect");

Page({
  data: {
    scene: "moments",
    target: "grandparents",
    photoPath: "",
    photoPreview: "",
    isGenerating: false, // 防抖标志
    clickEffects: [] // 点击动效列表
  },
  _lastGenerateTime: 0, // 上次生成时间
  onLoad(query) {
    const scene = query?.scene || "moments";
    this.setData({ scene });
  },
  setTarget(e) {
    triggerClickEffect(this, e);
    const target = e?.currentTarget?.dataset?.target;
    if (!target) return;
    this.setData({ target });
    track("target_select", { target });
  },
  async choosePhoto(e) {
    triggerClickEffect(this, e);
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ["image"],
        sourceType: ["album", "camera"],
        sizeType: ["compressed"]
      });
      const file = res?.tempFiles?.[0];
      const tempFilePath = file?.tempFilePath || "";
      if (!tempFilePath) return;
      
      // 显示上传中提示
      wx.showLoading({ title: "上传中...", mask: true });
      
      // 上传到云存储
      const cloudPath = `user-photos/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
      const uploadRes = await wx.cloud.uploadFile({
        cloudPath,
        filePath: tempFilePath
      });
      
      wx.hideLoading();
      
      const photoPath = uploadRes.fileID; // 保存云存储 fileID
      console.log("✅ [choosePhoto] 上传成功, fileID:", photoPath);
      
      this.setData({ photoPath, photoPreview: tempFilePath });
      track("photo_upload_success", { photoCount: 1, source: "unknown" });
      wx.showToast({ title: "上传成功", icon: "success", duration: 1500 });
    } catch (e) {
      wx.hideLoading();
      console.error("❌ [choosePhoto] 上传失败:", e);
      track("photo_upload_fail", { reason: "upload_fail" });
      wx.showToast({ title: "上传失败，请重试", icon: "none" });
    }
  },
  clearPhoto(e) {
    triggerClickEffect(this, e);
    this.setData({ photoPath: "", photoPreview: "" });
  },
  goResult(e) {
    triggerClickEffect(this, e);
    const { scene, target, photoPath, isGenerating } = this.data;

    // 防抖：3 秒内不允许重复点击
    const now = Date.now();
    const timeSinceLastGenerate = now - this._lastGenerateTime;
    const DEBOUNCE_TIME = 3000; // 3 秒防抖

    if (isGenerating || timeSinceLastGenerate < DEBOUNCE_TIME) {
      const remainingTime = Math.ceil((DEBOUNCE_TIME - timeSinceLastGenerate) / 1000);
      wx.showToast({ 
        title: `请稍候 ${remainingTime} 秒再生成`, 
        icon: "none",
        duration: 1500
      });
      return;
    }

    // 设置生成中状态
    this.setData({ isGenerating: true });
    this._lastGenerateTime = now;

    // 记录最近一次生成输入（MVP：本地存储）
    console.log("🔍 [Flow goResult] 保存到 localStorage, photoPath =", photoPath);
    set(KEY.lastGeneration, { 
      scene, 
      target, 
      photoPath, 
      createdAt: now,
      timestamp: now // 用于区分不同的生成请求
    });
    track("generate_click", { photoCount: photoPath ? 1 : 0 });

    // ✅ 自动使用 AI（文案 + 图片）
    const qs = `scene=${encodeURIComponent(scene)}&target=${encodeURIComponent(
      target
    )}&useAI=1&useAIPoster=1&ts=${now}`;
    
    console.log("🔍 [Flow goResult] URL 参数:", qs);
    
    wx.navigateTo({ 
      url: `/pages/result/index?${qs}`,
      success: () => {
        // 导航成功后，2 秒后重置状态（允许返回后重新生成）
        setTimeout(() => {
          this.setData({ isGenerating: false });
        }, 2000);
      },
      fail: () => {
        this.setData({ isGenerating: false });
      }
    });
  }
});


