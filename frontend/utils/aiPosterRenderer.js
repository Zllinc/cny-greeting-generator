/**
 * AI 海报渲染器
 * 根据 AI 生成的设计方案，动态绘制海报背景和装饰
 */

/**
 * 绘制背景
 * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 * @param {Object} backgroundConfig - 背景配置
 */
function drawBackground(ctx, width, height, backgroundConfig) {
  const { type, colors, direction } = backgroundConfig || {};
  
  ctx.save();
  
  if (type === "gradient" && colors && colors.length >= 2) {
    let gradient;
    
    switch (direction) {
      case "horizontal":
        gradient = ctx.createLinearGradient(0, 0, width, 0);
        break;
      case "radial":
        gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) / 2);
        break;
      case "vertical":
      default:
        gradient = ctx.createLinearGradient(0, 0, 0, height);
        break;
    }
    
    // 添加颜色停靠点
    colors.forEach((color, index) => {
      gradient.addColorStop(index / (colors.length - 1), color);
    });
    
    ctx.fillStyle = gradient;
  } else if (type === "solid" && colors && colors.length > 0) {
    ctx.fillStyle = colors[0];
  } else {
    // 默认红色渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#C41E3A");
    gradient.addColorStop(1, "#8B0000");
    ctx.fillStyle = gradient;
  }
  
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * 绘制装饰元素
 * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 * @param {Array<string>} decorations - 装饰元素列表
 * @param {string} accentColor - 强调色
 */
function drawDecorations(ctx, width, height, decorations = [], accentColor = "#FFD700") {
  ctx.save();
  ctx.shadowBlur = 0;
  
  decorations.forEach((decoration) => {
    const lowerDecoration = decoration.toLowerCase();
    
    // 福字
    if (lowerDecoration.includes("福") || lowerDecoration.includes("福字")) {
      drawFuCharacter(ctx, width, height, accentColor);
    }
    
    // 剪纸花纹
    if (lowerDecoration.includes("剪纸") || lowerDecoration.includes("花纹")) {
      drawPapercutPatterns(ctx, width, height);
    }
    
    // 祥云
    if (lowerDecoration.includes("祥云") || lowerDecoration.includes("云")) {
      drawClouds(ctx, width, height);
    }
    
    // 灯笼
    if (lowerDecoration.includes("灯笼")) {
      drawLantern(ctx, width, height, accentColor);
    }
    
    // 烟花
    if (lowerDecoration.includes("烟花") || lowerDecoration.includes("像素")) {
      drawFireworks(ctx, width, height);
    }
    
    // 金色边框
    if (lowerDecoration.includes("边框") || lowerDecoration.includes("框")) {
      drawBorder(ctx, width, height, accentColor);
    }
    
    // 飘带
    if (lowerDecoration.includes("飘带") || lowerDecoration.includes("丝带")) {
      drawRibbons(ctx, width, height, accentColor);
    }
    
    // 几何装饰
    if (lowerDecoration.includes("几何") || lowerDecoration.includes("方块")) {
      drawGeometricShapes(ctx, width, height, accentColor);
    }
  });
  
  ctx.restore();
}

// 绘制福字
function drawFuCharacter(ctx, width, height, color) {
  ctx.fillStyle = color;
  ctx.font = "bold 48px serif";
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 10;
  ctx.fillText("福", width / 2, height * 0.25);
  ctx.shadowBlur = 0;
}

// 绘制剪纸花纹（四角）
function drawPapercutPatterns(ctx, width, height) {
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  
  // 左上角
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.2, 0);
  ctx.quadraticCurveTo(width * 0.1, height * 0.05, 0, height * 0.15);
  ctx.closePath();
  ctx.fill();
  
  // 右上角
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(width * 0.8, 0);
  ctx.quadraticCurveTo(width * 0.9, height * 0.05, width, height * 0.15);
  ctx.closePath();
  ctx.fill();
  
  // 左下角
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(width * 0.2, height);
  ctx.quadraticCurveTo(width * 0.1, height * 0.95, 0, height * 0.85);
  ctx.closePath();
  ctx.fill();
  
  // 右下角
  ctx.beginPath();
  ctx.moveTo(width, height);
  ctx.lineTo(width * 0.8, height);
  ctx.quadraticCurveTo(width * 0.9, height * 0.95, width, height * 0.85);
  ctx.closePath();
  ctx.fill();
}

// 绘制祥云
function drawClouds(ctx, width, height) {
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  
  // 左上方祥云
  ctx.beginPath();
  ctx.ellipse(width * 0.2, height * 0.1, 60, 30, Math.PI / 6, 0, 2 * Math.PI);
  ctx.fill();
  
  // 右上方祥云
  ctx.beginPath();
  ctx.ellipse(width * 0.8, height * 0.15, 70, 35, -Math.PI / 6, 0, 2 * Math.PI);
  ctx.fill();
}

// 绘制灯笼
function drawLantern(ctx, width, height, color) {
  const centerX = width / 2;
  const bottomY = height - 80;
  
  ctx.fillStyle = "#FF4500";
  ctx.beginPath();
  ctx.arc(centerX, bottomY, 40, 0, Math.PI, true);
  ctx.lineTo(centerX + 40, bottomY);
  ctx.lineTo(centerX + 30, bottomY + 40);
  ctx.lineTo(centerX - 30, bottomY + 40);
  ctx.closePath();
  ctx.fill();
  
  // 金色穗子
  ctx.fillStyle = color;
  ctx.fillRect(centerX - 5, bottomY + 40, 10, 20);
}

// 绘制烟花
function drawFireworks(ctx, width, height) {
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  
  for (let i = 0; i < 10; i++) {
    const px = Math.random() * width;
    const py = Math.random() * height * 0.4;
    const size = Math.random() * 5 + 2;
    ctx.fillRect(px, py, size, size);
  }
}

// 绘制边框
function drawBorder(ctx, width, height, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, width - 8, height - 8);
}

// 绘制飘带
function drawRibbons(ctx, width, height, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  
  // 左侧飘带
  ctx.beginPath();
  ctx.moveTo(width * 0.1, height * 0.2);
  ctx.quadraticCurveTo(width * 0.05, height * 0.5, width * 0.15, height * 0.8);
  ctx.stroke();
  
  // 右侧飘带
  ctx.beginPath();
  ctx.moveTo(width * 0.9, height * 0.2);
  ctx.quadraticCurveTo(width * 0.95, height * 0.5, width * 0.85, height * 0.8);
  ctx.stroke();
}

// 绘制几何形状
function drawGeometricShapes(ctx, width, height, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.2;
  
  // 随机几何形状
  for (let i = 0; i < 5; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 30 + 10;
    
    if (Math.random() > 0.5) {
      // 圆形
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, 2 * Math.PI);
      ctx.fill();
    } else {
      // 方形
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }
  
  ctx.globalAlpha = 1.0;
}

/**
 * 自动换行函数
 */
function drawTextWithWrap(ctx, text, x, y, maxWidth, lineHeight) {
  let currentLine = '';
  let currentY = y;
  const words = text.split('');

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine + words[i];
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;

    if (testWidth > maxWidth && i > 0) {
      ctx.fillText(currentLine, x, currentY);
      currentLine = words[i];
      currentY += lineHeight;
    } else {
      currentLine = testLine;
    }
  }
  ctx.fillText(currentLine, x, currentY);
}

module.exports = {
  drawBackground,
  drawDecorations,
  drawTextWithWrap
};

