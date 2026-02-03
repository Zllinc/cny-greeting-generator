/**
 * 装饰元素生成器（纯代码绘制，无需外部素材）
 * 
 * 提供：福字、灯笼、祥云、剪纸花纹等春节元素
 */

/**
 * 绘制"福"字（简化版）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - 中心点 x
 * @param {number} y - 中心点 y
 * @param {number} size - 大小
 * @param {string} color - 颜色
 */
export function drawFuChar(ctx, x, y, size, color = '#FFD700') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', x, y);
  ctx.restore();
}

/**
 * 绘制灯笼
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - 中心点 x
 * @param {number} y - 顶部 y
 * @param {number} width - 宽度
 * @param {number} height - 高度
 */
export function drawLantern(ctx, x, y, width, height) {
  ctx.save();
  
  // 顶部小圆柱
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(x - width * 0.1, y, width * 0.2, height * 0.05);
  
  // 主体（椭圆）
  const cx = x;
  const cy = y + height * 0.5;
  const rx = width / 2;
  const ry = height * 0.4;
  
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#D80000';
  ctx.fill();
  
  // 中间横条（金色）
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(x - width * 0.5, cy - height * 0.05, width, height * 0.1);
  ctx.fillRect(x - width * 0.5, cy + height * 0.2, width, height * 0.08);
  
  // 底部流苏
  ctx.fillStyle = '#FFD700';
  for (let i = 0; i < 5; i++) {
    const tx = x - width * 0.4 + (width * 0.8 * i) / 4;
    const ty = y + height * 0.9;
    ctx.fillRect(tx, ty, width * 0.05, height * 0.15);
  }
  
  ctx.restore();
}

/**
 * 绘制祥云
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {string} color
 */
export function drawCloud(ctx, x, y, scale = 1, color = 'rgba(255, 255, 255, 0.8)') {
  ctx.save();
  ctx.fillStyle = color;
  
  // 三个重叠的圆形成云朵
  ctx.beginPath();
  ctx.arc(x, y, 20 * scale, 0, Math.PI * 2);
  ctx.arc(x + 25 * scale, y - 5 * scale, 25 * scale, 0, Math.PI * 2);
  ctx.arc(x + 50 * scale, y, 20 * scale, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

/**
 * 绘制剪纸花纹（简化版对称图案）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx - 中心 x
 * @param {number} cy - 中心 y
 * @param {number} size
 * @param {string} color
 */
export function drawPaperCut(ctx, cx, cy, size, color = '#D80000') {
  ctx.save();
  ctx.fillStyle = color;
  
  // 绘制对称的花瓣图案
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const x = cx + Math.cos(angle) * size * 0.4;
    const y = cy + Math.sin(angle) * size * 0.4;
    
    ctx.beginPath();
    ctx.arc(x, y, size * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // 中心圆
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

/**
 * 绘制烟花爆竹
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} size
 */
export function drawFirework(ctx, x, y, size) {
  ctx.save();
  
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const angle = (Math.PI * 2 * i) / rays;
    const length = size * (0.6 + Math.random() * 0.4);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.cos(angle) * length,
      y + Math.sin(angle) * length
    );
    ctx.strokeStyle = ['#FFD700', '#FF6B6B', '#FFA500', '#FFE66D'][i % 4];
    ctx.lineWidth = size * 0.08;
    ctx.stroke();
    
    // 末端小圆点
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * length,
      y + Math.sin(angle) * length,
      size * 0.1,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
  }
  
  ctx.restore();
}

/**
 * 绘制金色边框
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} borderWidth
 */
export function drawGoldBorder(ctx, x, y, width, height, borderWidth = 8) {
  ctx.save();
  
  // 外框（金色）
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(x, y, width, height);
  
  // 内框（深金色）
  ctx.strokeStyle = '#DAA520';
  ctx.lineWidth = borderWidth * 0.4;
  ctx.strokeRect(
    x + borderWidth * 0.6,
    y + borderWidth * 0.6,
    width - borderWidth * 1.2,
    height - borderWidth * 1.2
  );
  
  ctx.restore();
}

/**
 * 绘制红包
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 */
export function drawRedEnvelope(ctx, x, y, width, height) {
  ctx.save();
  
  // 主体
  ctx.fillStyle = '#D80000';
  ctx.fillRect(x, y, width, height);
  
  // 金色封口
  ctx.fillStyle = '#FFD700';
  const sealHeight = height * 0.15;
  ctx.fillRect(x, y, width, sealHeight);
  
  // 中间"福"字
  drawFuChar(ctx, x + width / 2, y + height * 0.5, width * 0.3, '#FFD700');
  
  // 四角装饰
  const cornerSize = width * 0.1;
  ctx.fillStyle = '#FFD700';
  [
    [x, y + sealHeight],
    [x + width - cornerSize, y + sealHeight],
    [x, y + height - cornerSize],
    [x + width - cornerSize, y + height - cornerSize]
  ].forEach(([cx, cy]) => {
    ctx.fillRect(cx, cy, cornerSize, cornerSize);
  });
  
  ctx.restore();
}

/**
 * 完整海报装饰示例
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 * @param {string} template - 模板类型：'papercut' | 'chinese' | 'pixel'
 */
export function applyDecorations(ctx, width, height, template = 'papercut') {
  ctx.save();
  
  switch (template) {
    case 'papercut_01': // 国潮剪纸
      // 四角剪纸花纹（更精致）
      drawPaperCut(ctx, 40, 35, 35, '#FFD700');
      drawPaperCut(ctx, width - 40, 35, 35, '#FFD700');
      drawPaperCut(ctx, 40, height - 35, 35, '#FFD700');
      drawPaperCut(ctx, width - 40, height - 35, 35, '#FFD700');
      
      // 顶部小装饰
      drawCloud(ctx, width * 0.25, 25, 0.5, 'rgba(255,215,0,0.3)');
      drawCloud(ctx, width * 0.75, 25, 0.5, 'rgba(255,215,0,0.3)');
      break;
      
    case 'chinese_01': // 新中式
      // 祥云装饰（更多层次）
      drawCloud(ctx, width * 0.15, 35, 0.7, 'rgba(255,255,255,0.5)');
      drawCloud(ctx, width * 0.75, 30, 0.6, 'rgba(255,255,255,0.4)');
      drawCloud(ctx, width * 0.85, height - 40, 0.5, 'rgba(255,215,0,0.3)');
      
      // 底部灯笼
      drawLantern(ctx, width * 0.25, height - 100, 50, 70);
      drawLantern(ctx, width * 0.75, height - 100, 50, 70);
      break;
      
    case 'pixel_01': // 像素喜庆
      // 烟花效果（更丰富）
      drawFirework(ctx, width * 0.2, 40, 25);
      drawFirework(ctx, width * 0.8, 35, 22);
      drawFirework(ctx, width * 0.15, height - 50, 20);
      drawFirework(ctx, width * 0.85, height - 55, 18);
      
      // 金色边框（更细致）
      drawGoldBorder(ctx, 15, 15, width - 30, height - 30, 4);
      break;
  }
  
  ctx.restore();
}

