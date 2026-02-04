const { track } = require("../../utils/analytics");
const { pick3 } = require("../../data/copyBank");
const { KEY, get, set } = require("../../utils/storage");
const { applyDecorations } = require("../../utils/decorations");
const { drawBackground, drawDecorations, drawTextWithWrap } = require("../../utils/aiPosterRenderer");
const { fetchQuota, consumeOnce, grantShareBonusOnce, getQuotaText } = require("../../utils/aiImageQuota");
const { renderShareCover } = require("../../utils/shareCover");
const { triggerClickEffect } = require("../../utils/clickEffect");
const { getShareCoverUrl } = require("../../utils/shareCoverCloud");

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function sceneName(scene) {
  return (
    {
      moments: "朋友圈",
      family_group: "家族群",
      elders_dm: "发给长辈"
    }[scene] || "朋友圈"
  );
}

const { getUIText } = require("../../config/zodiac");

Page({
  data: {
    scene: "moments",
    target: "grandparents",
    photoPath: "",
    copies: [],
    copySource: "本地模板",
    useAI: true, // ✅ 默认使用 AI，失败自动回退
    useAIPoster: false, // 是否使用 AI 生成拜年图片
    aiPosterPath: "", // AI 生成的拜年图片本地路径
    aiPosterUrl: "", // AI 生成的拜年图片远程 URL
    styleName: { safe: "稳妥款", warm: "温暖款", light: "轻松款" },
    isGeneratingAIPoster: false, // AI 海报生成状态
    loadingText: getUIText("loadingText"), // ✅ 从配置文件获取 Loading 文案

    // AI 图片生成配额（UI 展示）
    aiQuotaText: "",
    aiQuotaRemaining: 0,
    aiQuotaTotal: 0,
    aiQuotaUsed: 0,
    aiQuotaShareBonusGranted: false,
    aiNeedShare: false,
    clickEffects: [], // 点击动效列表
    isGeneratingCopy: false // 文案生成状态
  },
  async onLoad(query) {
    const scene = query?.scene || "moments";
    const target = query?.target || "grandparents";
    const useAI = query?.useAI === "1";
    const useAIPoster = query?.useAIPoster === "1"; // 是否使用 AI 生成拜年图片
    const timestamp = query?.ts || Date.now(); // 获取时间戳，用于区分每次生成请求
    const viewHistory = query?.viewHistory === "1"; // 是否是查看历史模式
    const last = get(KEY.lastGeneration, {});
    const photoPath = last?.photoPath || "";
    
    // 🐛 调试日志：查看是否正确接收到 AI 参数
    console.log("🔍 [Result onLoad] useAI =", useAI, ", useAIPoster =", useAIPoster, ", timestamp =", timestamp, ", viewHistory =", viewHistory);
    console.log("🔍 [Result onLoad] photoPath =", photoPath, ", last =", last);
    
    // ✅ 如果是查看历史模式，直接显示保存的内容
    if (viewHistory && last && (last.copies?.length > 0 || last.aiPosterPath || last.aiPosterUrl)) {
      console.log("📖 [Result onLoad] 查看历史模式，加载保存的内容");
      this.setData({
        scene: last.scene || scene,
        target: last.target || target,
        photoPath: last.photoPath || photoPath,
        useAI: false, // 查看历史时不重新生成
        useAIPoster: false,
        timestamp: last.timestamp || timestamp,
        // 直接显示保存的内容
        copies: last.copies || [],
        copySource: last.copySource || "历史记录",
        aiPosterPath: last.aiPosterPath || "",
        aiPosterUrl: last.aiPosterUrl || ""
      });
      this.refreshAIPosterQuota();
      await this.prepareShareCover();
      return; // 不重新生成，直接返回
    }
    
    const finalUseAIPoster = !!photoPath && (useAIPoster || true); // 有照片就启用 AI 拜年图片
    this.setData({
      scene,
      target,
      photoPath,
      useAI,
      useAIPoster: finalUseAIPoster,
      timestamp
    });
    this.refreshAIPosterQuota();
    await this.prepareShareCover();
    this.loadCopies();
  },
  async onReady() {
    // 等待文案加载完成后再生成海报（确保有文案可以放到海报上）
    // generatePoster 会在需要时调用 AI 设计
    
    // 如果开启了 AI 拜年图片且有照片，则调用 AI 生成
    const { useAIPoster, photoPath } = this.data;
    if (useAIPoster && photoPath) {
      // 只有“还有剩余次数”时才自动生成，避免一进来就弹窗打断
      const q = await fetchQuota();
      this.applyQuotaToUI(q);
      if (q.remaining > 0) {
        this.generateAIPoster();
      } else {
        console.log("ℹ️ [Result onReady] 今日 AI 图片次数已用完，等待用户分享领取或手动触发");
      }
    }
  },
  onShow() {
    track("result_view", {});
    this.refreshAIPosterQuota();
    this.checkShareRewardPending();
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
  loadImage(canvas, src) {
    return new Promise((resolve, reject) => {
      const img = canvas.createImage();
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  },
  downloadFile(url) {
    return new Promise((resolve, reject) => {
      wx.downloadFile({
        url,
        success: resolve,
        fail: reject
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
  async generatePoster() {
    const t0 = Date.now();
    try {
      const { photoPath, scene, target, templateId, copies, useAI, timestamp } = this.data;
      if (!photoPath) {
        return;
      }

      // 🎨 步骤 1：获取 AI 设计方案（如果开启 AI）
      let design = null;
      if (useAI && wx.cloud && wx.cloud.callFunction) {
        console.log("🎨 [generatePoster] 尝试获取 AI 设计方案...");
        wx.showLoading({ title: "AI 设计海报中...", mask: true });
        
        try {
          // 使用温暖款文案作为设计参考
          const copyText = copies?.[1]?.text || copies?.[0]?.text || "";
          
          const res = await wx.cloud.callFunction({
            name: "generatePosterDesign",
            data: { scene, target, templateId, copyText, timestamp }
          });
          
          if (res?.result?.success && res?.result?.design) {
            design = res.result.design;
            this.setData({ posterDesign: design });
            console.log("✅ [generatePoster] AI 设计成功：", design);
          } else {
            console.warn("⚠️ [generatePoster] AI 设计失败，使用默认样式");
          }
        } catch (e) {
          console.error("❌ [generatePoster] AI 设计调用失败：", e);
        }
        
        wx.hideLoading();
      }

      // 如果没有 AI 设计，使用默认设计
      if (!design) {
        design = {
          background: { type: "gradient", colors: ["#C41E3A", "#8B0000"], direction: "vertical" },
          decorations: [],
          textColor: "#FFD700",
          accentColor: "#FFD700"
        };
        // 使用原有的装饰系统
        design.useOldDecorations = true;
      }

      // 🖼️ 步骤 2：绘制海报
      const { canvas, width, height } = await this.getCanvas("#posterCanvas");
          const ctx = canvas.getContext("2d");
          const dpr = wx.getSystemInfoSync().pixelRatio || 2;
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
          ctx.scale(dpr, dpr);

      // 1. 绘制背景（使用 AI 设计或默认）
      drawBackground(ctx, width, height, design.background);

      // 2. 绘制装饰元素
      if (design.useOldDecorations) {
        // 使用原有的装饰系统（兼容）
        applyDecorations(ctx, width, height, templateId);
      } else {
        // 使用 AI 设计的装饰
        drawDecorations(ctx, width, height, design.decorations, design.accentColor);
      }

      // 3. 标题区
      ctx.fillStyle = design.textColor || "#FFD700";
      ctx.font = "bold 32px sans-serif";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
      ctx.fillText("新春快乐", width / 2, 60);

      ctx.font = "18px sans-serif";
      ctx.fillStyle = design.textColor ? `${design.textColor}CC` : "rgba(255,255,255,0.9)";
      const targetName = target === 'grandparents' ? '爷爷奶奶' : target === 'aunt_uncle' ? '叔叔阿姨' : '亲友';
      ctx.fillText(`送给${targetName}`, width / 2, 90);
      ctx.shadowBlur = 0;

      // 4. 照片区（圆角矩形）
      const img = await this.loadImage(canvas, photoPath);
      const imgW = width - 60;
      const imgH = Math.floor(imgW * 0.75);
      const x = 30;
      const y = 120;
      const r = 20;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + imgW, y, x + imgW, y + imgH, r);
          ctx.arcTo(x + imgW, y + imgH, x, y + imgH, r);
          ctx.arcTo(x, y + imgH, x, y, r);
          ctx.arcTo(x, y, x + imgW, y, r);
          ctx.closePath();
          ctx.clip();
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
          ctx.drawImage(img, x, y, imgW, imgH);
          ctx.restore();
      ctx.shadowBlur = 0;

      // 5. 文案卡片
      const cardX = 30;
      const cardY = y + imgH + 30;
      const cardW = width - 60;
      const cardH = 180;

      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 15;
      ctx.shadowOffsetY = 5;
      ctx.beginPath();
      ctx.moveTo(cardX + r, cardY);
      ctx.arcTo(cardX + cardW, cardY, cardX + cardW, cardY + cardH, r);
      ctx.arcTo(cardX + cardW, cardY + cardH, cardX, cardY + cardH, r);
      ctx.arcTo(cardX, cardY + cardH, cardX, cardY, r);
      ctx.arcTo(cardX, cardY, cardX + cardW, cardY, r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.shadowBlur = 0;

      // 绘制文案
      const copyText = copies?.[1]?.text || copies?.[0]?.text || "祝您新春快乐，万事如意！";
      ctx.fillStyle = "#333333";
      ctx.font = "18px sans-serif";
      ctx.textAlign = "left";
      drawTextWithWrap(ctx, copyText, cardX + 20, cardY + 30, cardW - 40, 28);

      // 6. 底部小字
      ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("春节拜年内容工厂 · MVP", width / 2, height - 36);

      const out = await this.exportCanvas(canvas);
          const posterPath = out?.tempFilePath || "";
          if (!posterPath) throw new Error("export_failed");

          this.setData({ posterPath });
      const last = get(KEY.lastGeneration, {});
      set(KEY.lastGeneration, { ...last, posterPath, avatarPath: this.data.avatarPath });

      track("generate_success", { templateId, photoCount: 1, durationMs: Date.now() - t0 });
    } catch (e) {
      console.error("Poster generation failed:", e);
      track("generate_fail", { failReason: e.message || "canvas_error" });
      wx.showToast({ title: "海报生成失败，可重试或换模板", icon: "none" });
    }
  },
  async generateAvatar() {
    const t0 = Date.now();
    try {
      const { photoPath, templateId } = this.data;
      if (!photoPath) return;

      const { canvas, width, height } = await this.getCanvas("#avatarCanvas");
      const ctx = canvas.getContext("2d");
      const dpr = wx.getSystemInfoSync().pixelRatio || 2;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.scale(dpr, dpr);

      const img = await this.loadImage(canvas, photoPath);
      const size = Math.min(width, height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;

      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, sx, sy, size, size, 0, 0, width, height);
      ctx.restore();

      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, size / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();

      const out = await this.exportCanvas(canvas);
      const avatarPath = out?.tempFilePath || "";
      if (!avatarPath) throw new Error("export_failed");

      this.setData({ avatarPath });
      const last = get(KEY.lastGeneration, {});
      set(KEY.lastGeneration, { ...last, avatarPath });

      track("avatar_generate_success", { durationMs: Date.now() - t0 });
    } catch (e) {
      console.error("Avatar generation failed:", e);
      track("avatar_generate_fail", { failReason: e.message || "canvas_error" });
    }
  },
  async loadCopies() {
    const { scene, target, useAI, timestamp } = this.data;
    
    // 🐛 调试日志：查看是否进入 AI 分支
    console.log("🔍 [loadCopies] useAI =", useAI, ", wx.cloud =", !!wx.cloud, ", timestamp =", timestamp);
    
    if (useAI && wx.cloud && wx.cloud.callFunction) {
      console.log("🚀 [loadCopies] 尝试调用 AI 云函数...");
      
      // 显示加载状态（使用页面内动画，而不是系统弹窗）
      this.setData({ isGeneratingCopy: true });
      
      try {
        const res = await wx.cloud.callFunction({
          name: "generateCopyAI",
          data: { 
            scene, 
            target, 
            timestamp // 传递时间戳，确保每次都是新请求
          }
        });
        
        this.setData({ isGeneratingCopy: false });
        console.log("✅ [loadCopies] AI 云函数返回：", res);
        
        // 检查是否配置了 AI
        if (res?.result?.success === false && res?.result?.reason === "ai_not_configured") {
          console.warn("⚠️ [loadCopies] AI 未配置，降级到云模板");
          wx.showToast({ 
            title: "AI 未配置，使用模板文案", 
            icon: "none", 
            duration: 2000 
          });
          // 继续执行，会尝试调用云模板
        } else {
          const copies = res?.result?.copies || [];
          if (copies.length >= 3 && res?.result?.success !== false) {
            this.setData({ copies, copySource: "AI 生成", isGeneratingCopy: false });
            console.log("✅ [loadCopies] 使用 AI 生成的文案");
            // ✅ 保存文案到本地存储
            const last = get(KEY.lastGeneration, {});
            set(KEY.lastGeneration, {
              ...last,
              copies,
              copySource: "AI 生成"
            });
            return;
          }
          console.warn("⚠️ [loadCopies] AI 返回的文案数量不足：", copies.length);
        }
      } catch (e) {
        this.setData({ isGeneratingCopy: false });
        console.error("❌ [loadCopies] AI 云函数调用失败：", e);
        wx.showToast({ title: "AI 生成失败，已回退模板文案", icon: "none", duration: 2000 });
      }
    }

    if (wx.cloud && wx.cloud.callFunction) {
      console.log("🚀 [loadCopies] 尝试调用云模板...");
      try {
        const res = await wx.cloud.callFunction({
          name: "getCopyTemplates",
          data: { scene, target }
        });
        console.log("✅ [loadCopies] 云模板返回：", res);
        
        const copies = res?.result?.copies || [];
        if (copies.length >= 3) {
          this.setData({ copies, copySource: "云模板" });
          console.log("✅ [loadCopies] 使用云模板");
          // ✅ 保存文案到本地存储
          const last = get(KEY.lastGeneration, {});
          set(KEY.lastGeneration, {
            ...last,
            copies,
            copySource: "云模板"
          });
          return;
        }
    } catch (e) {
        console.error("❌ [loadCopies] 云模板调用失败：", e);
      }
    }

    console.log("📦 [loadCopies] 使用本地模板");
    const localCopies = pick3(target);
    this.setData({ copies: localCopies, copySource: "本地模板" });
    // ✅ 保存本地模板到本地存储
    const last = get(KEY.lastGeneration, {});
    set(KEY.lastGeneration, {
      ...last,
      copies: localCopies,
      copySource: "本地模板"
    });
  },
  async regenerate(e) {
    triggerClickEffect(this, e);
    // 清空之前的 AI 生成结果
    this.setData({ aiPosterPath: "", aiPosterUrl: "" });
    
    // 刷新配额并生成
    await this.refreshAIPosterQuota();
    if (this.data.aiQuotaRemaining <= 0) {
      this.promptShareForQuota();
      return;
    }
    this.generateAIPoster();
  },
  regenerateCopy(e) {
    triggerClickEffect(this, e);
    // 重新生成文案（带新的 timestamp 确保内容不同）
    const newTimestamp = Date.now();
    this.setData({ timestamp: newTimestamp, copies: [] });
    this.loadCopies();
  },
  goBack(e) {
    triggerClickEffect(this, e);
    // 返回上一页（Flow 页面）
    wx.navigateBack({
      delta: 1,
      fail: () => {
        // 如果没有上一页，跳转到首页
        wx.redirectTo({ url: "/pages/home/index" });
      }
    });
  },
  async savePoster() {
    const { posterPath } = this.data;
    if (!posterPath) {
      wx.showToast({ title: "请先生成海报", icon: "none" });
      return;
    }
    try {
      await wx.saveImageToPhotosAlbum({ filePath: posterPath });
      track("poster_save", {});
      wx.showToast({ title: "已保存到相册", icon: "success" });
    } catch (e) {
      wx.showToast({ title: "保存失败，请授权相册权限", icon: "none" });
    }
  },
  async saveAvatar() {
    const { avatarPath } = this.data;
    if (!avatarPath) {
      wx.showToast({ title: "请先生成头像", icon: "none" });
      return;
    }
    try {
      await wx.saveImageToPhotosAlbum({ filePath: avatarPath });
      track("avatar_save", {});
      wx.showToast({ title: "已保存到相册", icon: "success" });
    } catch (e) {
      wx.showToast({ title: "保存失败，请授权相册权限", icon: "none" });
    }
  },
  copyCopy(e) {
    triggerClickEffect(this, e);
    const text = e?.currentTarget?.dataset?.text || "";
    if (!text) return;
    wx.setClipboardData({
      data: text,
      success: () => {
        track("copy_copy", {});
        wx.showToast({ title: "已复制", icon: "success" });
      }
    });
  },
  share() {
    track("share_click", {});
    wx.showShareMenu({ withShareTicket: true });
  },

  // ===== 配额相关 =====
  applyQuotaToUI(q) {
    const text = getQuotaText(q);
    this.setData({
      aiQuotaText: text,
      aiQuotaRemaining: q.remaining,
      aiQuotaTotal: q.total,
      aiQuotaUsed: q.used,
      aiQuotaShareBonusGranted: q.shareBonusGranted,
      aiNeedShare: q.remaining <= 0
    });
  },
  async refreshAIPosterQuota() {
    const q = await fetchQuota(true);
    console.log("🔍 [refreshAIPosterQuota] quota:", q);
    this.applyQuotaToUI(q);
    if (q.remaining <= 0) {
      this.setData({ aiNeedShare: true });
    }
  },
  consumeAIPosterQuota() {
    return consumeOnce();
  },
  async grantShareBonusOnce() {
    const res = await grantShareBonusOnce();
    console.log("🔍 [grantShareBonusOnce] res:", res);
    const q = res?.quota || (await fetchQuota(true));
    this.applyQuotaToUI(q);
    if (!res?.success) {
      console.warn("⚠️ [grantShareBonusOnce] failed:", res);
      wx.showToast({ title: "领取失败，请稍后重试", icon: "none", duration: 1500 });
      return res;
    }
    if (!res.granted) {
      wx.showToast({ title: "今日分享奖励已领取", icon: "none", duration: 1500 });
      return res;
    }
    track("ai_image_share_bonus_granted", { day: todayKey() });
    wx.showToast({ title: "已领取 1 次生成机会", icon: "success", duration: 1800 });
    return res;
  },
  promptShareForQuota() {
    const used = this.data.aiQuotaUsed || 0;
    const total = this.data.aiQuotaTotal || 0;
    track("ai_image_quota_blocked", { used, total, day: todayKey() });
    wx.showModal({
      title: "领取一次免费生成",
      content: "今日免费次数已用完。您可以选择分享给好友，领取 1 次额外生成机会（不强制）。",
      confirmText: "去分享领取",
      cancelText: "明天再来",
      success: (res) => {
        if (res.confirm) {
          // 标记“已发起分享”，回到页面时尝试发放奖励
          set(KEY.shareRewardPending, { at: Date.now(), from: "result" });
          // 仅引导，不强制；用户可使用页面分享按钮完成分享
          wx.showShareMenu({ withShareTicket: true });
          wx.showToast({ title: "点击页面“分享”按钮领取", icon: "none", duration: 2500 });
        }
      }
    });
  },
  async checkShareRewardPending() {
    const pending = get(KEY.shareRewardPending, null);
    console.log("🔍 [checkShareRewardPending] pending:", pending);
    if (!pending || !pending.at) return;
    const elapsed = Date.now() - pending.at;
    // 避免误触立即触发（给分享流程一点时间）
    if (elapsed < 1500) return;
    // 清理标记，避免重复触发
    set(KEY.shareRewardPending, null);
    // 如果今天已领取过奖励，就不再调用
    if (this.data.aiQuotaShareBonusGranted) return;
    const res = await this.grantShareBonusOnce();
    if (!res?.success) {
      wx.showToast({ title: "分享奖励领取失败", icon: "none", duration: 1500 });
      return;
    }
    await this.refreshAIPosterQuota();
  },

  // ===== 分享封面图（高转化）=====
  async prepareShareCover() {
    // ✅ 优先使用云存储的静态图片，如果没有配置则使用 Canvas 生成
    const app = getApp();
    
    // 如果配置还没加载，等待一下（最多等待 2 秒）
    let retryCount = 0;
    while (!app.globalData.shareCoverFileID && retryCount < 20) {
      await new Promise(resolve => setTimeout(resolve, 100));
      retryCount++;
    }
    
    console.log('🔍 [result] shareCoverFileID:', app.globalData.shareCoverFileID);
    
    if (app.globalData.shareCoverFileID) {
      const cloudUrl = await getShareCoverUrl(app.globalData.shareCoverFileID);
      console.log('🔍 [result] cloudUrl:', cloudUrl);
      if (cloudUrl) {
        this.setData({ shareImageUrl: cloudUrl });
        console.log('✅ [result] 使用云存储分享封面:', cloudUrl);
        return;
      } else {
        console.warn('⚠️ [result] 云存储 URL 获取失败，降级到 Canvas');
      }
    } else {
      console.warn('⚠️ [result] 未配置 shareCoverFileID，使用 Canvas 生成');
    }
    
    // 降级：使用 Canvas 生成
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
      if (path) {
        this.setData({ shareImageUrl: path });
        console.log("✅ [shareCover] Canvas 生成成功:", path);
      }
    } catch (e) {
      console.warn("⚠️ [shareCover] 生成失败（不影响分享）:", e);
    }
  },
  
  /**
   * 调用通义万相 AI 生成拜年图片
   */
  async generateAIPoster(e) {
    if (e) triggerClickEffect(this, e);
    console.log("🎨 [generateAIPoster] 开始生成 AI 拜年图片");
    const { photoPath, scene, target, timestamp } = this.data;
    
    if (!photoPath) {
      console.warn("⚠️ [generateAIPoster] 没有照片，跳过");
      return;
    }

    if (this.data.isGeneratingAIPoster) return;

    // 配额检查：无剩余则提示分享领取
    const q = await fetchQuota(true);
    this.applyQuotaToUI(q);
    if (q.remaining <= 0 || this.data.aiNeedShare) {
      this.setData({ aiNeedShare: true });
      this.promptShareForQuota();
      wx.showToast({ title: "今日次数已用完，请先分享领取", icon: "none", duration: 1800 });
      return;
    }
    
    this.setData({ isGeneratingAIPoster: true });
    wx.showLoading({ title: "AI 生成拜年图片中...", mask: true });
    
    try {
      // 1. 获取图片的临时访问 URL
      console.log("📷 [generateAIPoster] photoPath:", photoPath);
      
      if (!photoPath.startsWith("cloud://")) {
        throw new Error("照片未上传到云存储，请重新上传照片");
      }
      
      const tempFileRes = await wx.cloud.getTempFileURL({
        fileList: [photoPath]
      });
      
      if (!tempFileRes.fileList || tempFileRes.fileList.length === 0) {
        throw new Error("获取图片 URL 失败");
      }
      
      const imageUrl = tempFileRes.fileList[0].tempFileURL;
      console.log("📷 [generateAIPoster] 图片 URL:", imageUrl);
      
      if (!imageUrl) {
        throw new Error("图片 URL 为空");
      }
      
      // 2. 调用云函数生成 AI 拜年图片
      const res = await wx.cloud.callFunction({
        name: "generateNewYearImage",
        data: {
          imageUrl,
          scene,
          target,
          timestamp
        }
      });
      
      console.log("📥 [generateAIPoster] 云函数返回:", res);
      
      if (res.result.success) {
        const aiPosterUrl = res.result.imageUrl || "";
        this.setData({ aiPosterUrl });

        // 3. 将生成的图片保存到本地（可选）
        let tempFilePath = "";
        try {
          const downloadRes = await this.downloadFile(aiPosterUrl);
          console.log("📥 [generateAIPoster] downloadRes:", downloadRes);
          tempFilePath = downloadRes?.tempFilePath || "";
        } catch (downloadErr) {
          console.warn("⚠️ [generateAIPoster] 下载失败，可能是域名未配置:", downloadErr);
        }

        this.setData({ aiPosterPath: tempFilePath });
        wx.showToast({ title: "AI 拜年图片生成成功！", icon: "success", duration: 2000 });
        console.log("✅ [generateAIPoster] 生成成功:", tempFilePath || aiPosterUrl);

        // ✅ 成功后再扣减配额（避免失败也扣次数）
        const consumeRes = await this.consumeAIPosterQuota();
        const q2 = consumeRes?.quota || (await fetchQuota(true));
        this.applyQuotaToUI(q2);
        track("ai_image_generate_success", { day: todayKey(), used: q2.used, total: q2.total });

        // 4. 保存到本地存储（包含完整信息）
        const last = get(KEY.lastGeneration, {});
        set(KEY.lastGeneration, {
          ...last,
          scene: this.data.scene,
          target: this.data.target,
          photoPath: this.data.photoPath,
          timestamp: this.data.timestamp,
          copies: this.data.copies || [],
          copySource: this.data.copySource || "本地模板",
          aiPosterPath: tempFilePath,
          aiPosterUrl,
          createdAt: last.createdAt || Date.now()
        });
      } else {
        throw new Error(res.result.message || "生成失败");
      }
    } catch (e) {
      console.error("❌ [generateAIPoster] 生成失败:", e);
      track("ai_image_generate_fail", { day: todayKey(), error: String(e?.message || e) });
      wx.showToast({
        title: `AI 生成失败: ${e.message || "请重试"}`,
        icon: "none",
        duration: 3000
      });
    } finally {
      this.setData({ isGeneratingAIPoster: false });
      wx.hideLoading();
    }
  },
  
  /**
   * 保存 AI 生成的拜年图片
   */
  async saveAIPoster(e) {
    triggerClickEffect(this, e);
    const { aiPosterPath, aiPosterUrl } = this.data;
    if (!aiPosterPath && !aiPosterUrl) {
      wx.showToast({ title: "请先生成 AI 拜年图片", icon: "none" });
      return;
    }
    try {
      let filePath = aiPosterPath;
      if (!filePath && aiPosterUrl) {
        const downloadRes = await this.downloadFile(aiPosterUrl);
        filePath = downloadRes?.tempFilePath || "";
      }
      if (!filePath) {
        wx.showToast({ title: "下载失败，请配置下载域名", icon: "none" });
        return;
      }
      await wx.saveImageToPhotosAlbum({ filePath });
      track("ai_poster_save", {});
      wx.showToast({ title: "已保存到相册", icon: "success" });
    } catch (e) {
      wx.showToast({ title: "保存失败，请授权相册权限", icon: "none" });
    }
  },
  
  /**
   * 分享配置（生肖元素已解耦）
   */
  onShareAppMessage() {
    const { scene, target } = this.data;
    const app = getApp();
    // 记录"即将分享"，回到页面时尝试发放奖励
    set(KEY.shareRewardPending, { at: Date.now(), from: "share_menu" });
    // ✅ 优先使用 Canvas 生成的图片（避免大文件打包问题）
    // 如果用户需要自定义图片，建议上传到云存储并使用网络 URL
    return {
      title: app.globalData.zodiacUI.shareTitle,
      path: `/pages/home/index?from=share&scene=${scene}&target=${target}`,
      imageUrl: this.data.shareImageUrl || "", // ✅ 使用 Canvas 生成的分享封面
      success: () => {
        track("share_success", { from: "result" });
        // 标记分享已发生，回到页面再发放奖励（兼容部分机型不回调）
        set(KEY.shareRewardPending, { at: Date.now(), from: "result" });
        this.grantShareBonusOnce().then(() => this.refreshAIPosterQuota());
      },
      fail: (err) => {
        track("share_fail", { from: "result" });
        console.warn("⚠️ [share] fail:", err);
      }
    };
  }
});
