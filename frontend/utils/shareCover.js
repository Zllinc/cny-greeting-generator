function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/**
 * 绘制高转化分享封面（纯 Canvas，无需放 png 文件）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {{ title?: string, subtitle?: string, cta?: string }} opts
 */
function renderShareCover(ctx, w, h, opts = {}) {
  const title = opts.title || "春节拜年内容工厂";
  const subtitle = opts.subtitle || "AI 生成拜年图片 + 可复制文案";
  const cta = opts.cta || "点我 30 秒生成";

  // 背景渐变（红 → 深红）
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#D80000");
  bg.addColorStop(1, "#9F0B0B");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 斜向高光
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#FFFFFF";
  ctx.translate(w * 0.2, -h * 0.1);
  ctx.rotate((-18 * Math.PI) / 180);
  ctx.fillRect(0, 0, w * 0.9, h * 0.35);
  ctx.restore();

  // 中央白卡片
  const pad = Math.floor(w * 0.08);
  const cardX = pad;
  const cardY = Math.floor(h * 0.22);
  const cardW = w - pad * 2;
  const cardH = Math.floor(h * 0.56);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  roundRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.fill();
  ctx.restore();

  // 金色顶部条
  const gold = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  gold.addColorStop(0, "#FFD37A");
  gold.addColorStop(1, "#FFEA95");
  ctx.fillStyle = gold;
  roundRect(ctx, cardX, cardY, cardW, 34, 18);
  ctx.fill();

  // 标题
  ctx.fillStyle = "#2C1810";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(title, cardX + 22, cardY + 52);

  // 副标题
  ctx.fillStyle = "#8A4B4B";
  ctx.font = "18px sans-serif";
  ctx.fillText(subtitle, cardX + 22, cardY + 92);

  // CTA 按钮
  const btnW = Math.min(220, Math.floor(cardW * 0.55));
  const btnH = 46;
  const btnX = cardX + 22;
  const btnY = cardY + cardH - btnH - 20;

  const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
  btnGrad.addColorStop(0, "#D81E06");
  btnGrad.addColorStop(1, "#B71C1C");
  ctx.fillStyle = btnGrad;
  roundRect(ctx, btnX, btnY, btnW, btnH, 14);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 18px sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(cta, btnX + 16, btnY + btnH / 2);

  // 角落小标签
  const tagX = cardX + cardW - 128;
  const tagY = cardY + 52;
  ctx.fillStyle = "rgba(216,30,6,0.10)";
  roundRect(ctx, tagX, tagY, 106, 30, 999);
  ctx.fill();
  ctx.fillStyle = "#D81E06";
  ctx.font = "bold 14px sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("可免费使用", tagX + 12, tagY + 15);

  // 底部小字（更像品牌）
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "14px sans-serif";
  ctx.textBaseline = "bottom";
  ctx.textAlign = "left";
  ctx.fillText("春节拜年内容工厂 · 一键生成祝福", pad, h - pad);
}

module.exports = {
  renderShareCover
};



