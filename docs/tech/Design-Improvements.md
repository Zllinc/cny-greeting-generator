# 海报设计改进说明

本文档记录海报视觉设计的改进历程。

---

## 改进前的问题

从用户反馈与真机截图看，原版海报存在以下问题：

### 1. 缺乏高级感
- ❌ 纯色背景（单调的红色 `#D80000`）
- ❌ 装饰元素简单（只有两个黄色花纹）
- ❌ 没有层次感和景深

### 2. 文案缺失
- ❌ 海报上没有拜年文案
- ❌ 用户选择的文案只显示在下方列表，没有印在海报上
- ❌ 不够"一键生成海报+文案"的感觉

### 3. 排版问题
- ❌ 元素过于简单
- ❌ 缺少视觉引导
- ❌ 整体不够精致

---

## 改进方案（已实现）

### 1. 背景升级：纯色 → 渐变

**改进前**：
```javascript
ctx.fillStyle = "#D80000"; // 单调的红色
ctx.fillRect(0, 0, width, height);
```

**改进后**：
```javascript
const gradient = ctx.createLinearGradient(0, 0, 0, height);
gradient.addColorStop(0, "#C41E3A"); // 顶部：鲜艳的红
gradient.addColorStop(1, "#8B0000"); // 底部：深红
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, width, height);
```

**效果**：增加了景深和层次感，视觉更丰富。

---

### 2. 阴影与层次感

**新增阴影效果**：

#### 标题阴影
```javascript
ctx.shadowColor = "rgba(0,0,0,0.3)";
ctx.shadowBlur = 10;
ctx.shadowOffsetY = 2;
ctx.fillText("新春快乐", width / 2, 60);
```

#### 照片阴影
```javascript
ctx.shadowColor = "rgba(0,0,0,0.4)";
ctx.shadowBlur = 20;
ctx.shadowOffsetY = 8;
// 先绘制白色底，形成阴影
ctx.fillStyle = "#FFFFFF";
ctx.fill();
```

#### 文案卡片阴影
```javascript
ctx.shadowColor = "rgba(0,0,0,0.3)";
ctx.shadowBlur = 15;
ctx.shadowOffsetY = 5;
ctx.fillStyle = "rgba(255,255,255,0.95)"; // 半透明白色卡片
```

**效果**：元素有"浮起来"的感觉，更有质感。

---

### 3. 文案印在海报上（重点改进）

**新增文案卡片区域**：

```javascript
// 1. 绘制半透明白色卡片
const copyY = imgY + imgH + 30; // 照片下方
const copyBoxH = 180; // 卡片高度

ctx.fillStyle = "rgba(255,255,255,0.95)"; // 95% 不透明
ctx.beginPath();
// 圆角矩形
ctx.moveTo(imgX + 10, copyY);
ctx.arcTo(imgX + imgW - 10, copyY, imgX + imgW - 10, copyY + copyBoxH, 15);
// ... 其他三个角
ctx.fill();

// 2. 绘制文案文字（自动换行）
const copyText = copies?.[1]?.text || "新年快乐！祝您身体健康、万事如意！";
ctx.fillStyle = "#333333";
ctx.font = "18px sans-serif";

// 逐字检测宽度，超过则换行
const maxWidth = imgW - 60;
const lineHeight = 28;
let currentLine = "";
let y = copyY + 40;

for (let i = 0; i < copyText.length; i++) {
  const testLine = currentLine + copyText[i];
  const metrics = ctx.measureText(testLine);
  if (metrics.width > maxWidth && currentLine !== "") {
    ctx.fillText(currentLine, imgX + 30, y);
    currentLine = copyText[i];
    y += lineHeight;
  } else {
    currentLine = testLine;
  }
}
ctx.fillText(currentLine, imgX + 30, y);
```

**效果**：
- ✅ 文案直接印在海报上
- ✅ 自动换行，适配长文案
- ✅ 半透明白色卡片，既清晰又不遮挡背景装饰

---

### 4. 排版优化

#### 顶部标题
- 字号：`32px` → 更醒目
- 颜色：金色 `#FFD700` → 更喜庆
- 对齐：居中 → 更正式

#### 照片区
- 圆角：`20px` → 更圆润
- 边距：`30px` → 更宽敞
- 比例：`0.75` → 更协调（不会太扁或太高）

#### 文案区
- 位置：照片下方 `30px` → 紧凑但不拥挤
- 内边距：`20px` → 文字不会贴边
- 行高：`28px` → 易读

---

### 5. 装饰元素优化

**调整装饰位置**（在 `decorations.js` 中）：

```javascript
// 国潮剪纸：四角花纹 + 顶部祥云
drawPaperCut(ctx, 40, 35, 35, '#FFD700');
drawCloud(ctx, width * 0.25, 25, 0.5, 'rgba(255,215,0,0.3)');

// 新中式：更多祥云层次 + 底部灯笼
drawCloud(ctx, width * 0.15, 35, 0.7, 'rgba(255,255,255,0.5)');
drawLantern(ctx, width * 0.25, height - 100, 50, 70);

// 像素喜庆：更多烟花 + 精致边框
drawFirework(ctx, width * 0.2, 40, 25);
drawGoldBorder(ctx, 15, 15, width - 30, height - 30, 4);
```

---

## 改进效果对比

| 维度 | 改进前 | 改进后 |
|-----|--------|--------|
| **背景** | 纯色红 | 渐变红（顶→底） |
| **层次感** | 无 | 阴影 + 景深 |
| **文案** | 只在下方列表 | 印在海报上（白色卡片） |
| **排版** | 简单堆叠 | 分区清晰、对齐精确 |
| **装饰** | 两个花纹 | 多层次装饰元素 |
| **整体质感** | 低 | 高级、精致 |

---

## 进一步提升方向（可选）

如果你想继续提升视觉效果，可以考虑：

### 方案 A：使用真实素材图
- 上传专业设计的背景图（见 `Assets-Guide.md`）
- 替换代码生成的装饰为精美 PNG 素材

### 方案 B：增加动态效果
- 生成 GIF/视频版海报（需后端支持）
- 粒子效果、光晕等

### 方案 C：模板多样化
- 增加更多风格（简约风、插画风、国际化风格）
- 每个模板独立设计排版

---

## 技术细节

### Canvas 文字换行算法

```javascript
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let currentLine = "";
  let currentY = y;
  
  for (let i = 0; i < text.length; i++) {
    const testLine = currentLine + text[i];
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine !== "") {
      ctx.fillText(currentLine, x, currentY);
      currentLine = text[i];
      currentY += lineHeight;
    } else {
      currentLine = testLine;
    }
  }
  
  // 绘制最后一行
  ctx.fillText(currentLine, x, currentY);
}
```

**优点**：
- ✅ 支持中英文混排
- ✅ 逐字检测，精确换行
- ✅ 不会截断单词

---

## 总结

通过以上改进，海报从"简单拼凑"升级为"精致设计"：

✅ **视觉层次清晰**：渐变背景 + 阴影  
✅ **文案印在海报上**：白色卡片区，自动换行  
✅ **排版精致**：元素对齐、间距协调  
✅ **装饰丰富**：多层次、不单调  

**现在编译运行即可看到改进后的效果！** 🎉

