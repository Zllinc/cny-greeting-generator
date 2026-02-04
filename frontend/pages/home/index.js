const { track } = require("../../utils/analytics");
const { KEY, get } = require("../../utils/storage");
const { getUIText } = require("../../config/zodiac");
const { grantShareBonusOnce } = require("../../utils/aiImageQuota");
const { renderShareCover } = require("../../utils/shareCover");
const { triggerClickEffect } = require("../../utils/clickEffect");
const { getShareCoverUrl } = require("../../utils/shareCoverCloud");

Page({
  data: {
    last: null,
    // ✅ 从配置文件获取界面文案
    heroTitle: getUIText("heroTitle"),
    heroBadge: getUIText("heroBadge"),
    shareImageUrl: "",
    clickEffects: [] // 点击动效列表
  },
  async onLoad() {
    // ✅ 优先使用云存储的静态图片，如果没有配置则使用 Canvas 生成
    const app = getApp();
    
    // 如果配置还没加载，等待一下（最多等待 2 秒）
    let retryCount = 0;
    while (!app.globalData.shareCoverFileID && retryCount < 20) {
      await new Promise(resolve => setTimeout(resolve, 100));
      retryCount++;
    }
    
    console.log('🔍 [home] shareCoverFileID:', app.globalData.shareCoverFileID);
    
    if (app.globalData.shareCoverFileID) {
      const cloudUrl = await getShareCoverUrl(app.globalData.shareCoverFileID);
      console.log('🔍 [home] cloudUrl:', cloudUrl);
      if (cloudUrl) {
        this.setData({ shareImageUrl: cloudUrl });
        console.log('✅ [home] 使用云存储分享封面:', cloudUrl);
        return;
      } else {
        console.warn('⚠️ [home] 云存储 URL 获取失败，降级到 Canvas');
      }
    } else {
      console.warn('⚠️ [home] 未配置 shareCoverFileID，使用 Canvas 生成');
    }
    
    // 降级：使用 Canvas 生成
    this.prepareShareCover();
  },
  onShow() {
    track("home_view", {});
    const last = get(KEY.lastGeneration, null);
    if (last?.createdAt) {
      const d = new Date(last.createdAt);
      last.createdAtText = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(
        2,
        "0"
      )}:${String(d.getMinutes()).padStart(2, "0")}`;
    }
    this.setData({ last });
  },
  getCanvas(selector, retry = 0) {
    return new Promise((resolve, reject) => {
      const q = wx.createSelectorQuery().in(this);
      q.select(selector)
        .fields({ node: true, size: true })
        .exec((res) => {
          const canvas = res?.[0]?.node;
          const { width, height } = res?.[0] || {};
          if ((!canvas || !width || !height) && retry < 1) {
            setTimeout(() => {
              this.getCanvas(selector, retry + 1).then(resolve).catch(reject);
            }, 30);
            return;
          }
          if (!canvas || !width || !height) {
            reject(new Error("canvas_not_found"));
            return;
          }
          resolve({ canvas, width, height });
        });
    });
  },
  exportCanvas(canvas) {
    return new Promise((resolve, reject) => {
      wx.canvasToTempFilePath({
        canvas,
        fileType: "png",
        quality: 1,
        success: resolve,
        fail: reject
      });
    });
  },
  async prepareShareCover() {
    try {
      const { canvas, width, height } = await this.getCanvas("#shareCanvas");
      const ctx = canvas.getContext("2d");
      const dpr = wx.getSystemInfoSync().pixelRatio || 2;
      const w = Math.floor(width * dpr);
      const h = Math.floor(height * dpr);
      canvas.width = w;
      canvas.height = h;
      ctx.scale(dpr, dpr);

      renderShareCover(ctx, width, height, {
        title: "春节拜年内容工厂",
        subtitle: "AI 生成拜年图片 + 可复制文案",
        cta: "点我一键生成"
      });

      const out = await this.exportCanvas(canvas);
      const path = out?.tempFilePath || "";
      if (path) this.setData({ shareImageUrl: path });
    } catch (e) {
      console.warn("⚠️ [home shareCover] 生成失败（不影响分享）:", e);
    }
  },
  goFlow(e) {
    triggerClickEffect(this, e);
    const scene = e?.currentTarget?.dataset?.scene || "moments";
    track("scene_select", { scene });
    wx.navigateTo({ url: `/pages/flow/index?scene=${scene}` });
  },
  goLast(e) {
    triggerClickEffect(this, e);
    const last = this.data.last;
    if (!last) {
      wx.showToast({ title: "暂无可用作品", icon: "none" });
      return;
    }
    // ✅ 添加 viewHistory=1 参数，表示查看历史模式
    const qs = `scene=${encodeURIComponent(last.scene || "moments")}&target=${encodeURIComponent(
      last.target || "grandparents"
    )}&viewHistory=1&ts=${last.timestamp || Date.now()}`;
    wx.navigateTo({ url: `/pages/result/index?${qs}` });
  },
  goLegal(e) {
    triggerClickEffect(this, e);
    wx.navigateTo({ url: "/pages/legal/index" });
  },
  onShareAppMessage() {
    // ✅ 优先使用 Canvas 生成的图片（避免大文件打包问题）
    // 如果用户需要自定义图片，建议上传到云存储并使用网络 URL
    return {
      title: "春节拜年内容工厂｜AI 一键生成拜年图片与文案",
      path: "/pages/home/index?from=share",
      imageUrl: this.data.shareImageUrl || "",
      success: () => {
        track("share_success", { from: "home" });
        grantShareBonusOnce().then((res) => {
          if (res?.success && res?.granted) {
            wx.showToast({ title: "已领取 1 次生成机会", icon: "success", duration: 1800 });
          } else if (res?.success && !res?.granted) {
            wx.showToast({ title: "今日分享奖励已领取", icon: "none", duration: 1500 });
          } else {
            wx.showToast({ title: "领取失败，请稍后重试", icon: "none", duration: 1500 });
          }
        });
      },
      fail: () => {
        track("share_fail", { from: "home" });
      }
    };
  }
});


