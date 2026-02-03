# 技术方案｜春节拜年内容工厂（微信小程序 MVP）

## 1. 产品是什么（从现有 PRD/IA/指标提炼）

这是一个 **“30 秒出图的拜年结果包生成器”**，用户以“场景入口”为主线：

`Home（选场景） → Flow（选对象/上传/选模板） → Result（海报/头像挂件/文案）`

MVP 一键生成同屏结果包：
- **海报/贺卡图**：可保存/分享
- **头像挂件**：可保存（MVP 可先占位）
- **拜年文案 3 条**：稳妥/温暖/轻松，一键复制

约束与边界：
- **MVP 默认本地处理图片**（减少隐私与后端成本）
- **不做换脸/深度伪造/名人导向**
- 文案生成优先走 **模板库 + 变量槽位 + 规则过滤**，保证稳定与可控

## 2. 技术选型（MVP 优先“稳定/快/低成本”）

### 2.1 小程序端（必选）
- **原生小程序**：WXML/WXSS/JS
- **Canvas 2D（端上合成）**：生成 `1080x1920` 海报、`1080x1080` 头像图（后续）
- **本地存储**：`wx.setStorageSync` 缓存最近 20 条生成记录
- **埋点**：优先 `wx.reportAnalytics`（公众号后台自定义分析）；未配置时降级日志

### 2.2 UI / 工具库（推荐）
- **UI 组件库**：`tdesign-miniprogram`（可替换为 Vant Weapp/WeUI）
- **类型提示**：`miniprogram-api-typings`
- **工程化**：ESLint + Prettier（本仓库已放到 `frontend`）

### 2.3 后端（使用微信云开发）
MVP 采用 **微信云开发**（免运维、低成本、与小程序深度集成）：

**使用场景**：
- 模板/文案 **热更新**（云数据库存储，前端直接读取）
- **云存储**托管海报模板素材（自动 CDN）
- **云函数**提供接口（如 `getCopyTemplates`、`getTemplateList`）
- **埋点上报**（可选，写入云数据库或对接第三方）

**云函数列表**（已在 `frontend/cloudfunctions/` 中）：
- `getCopyTemplates`：获取文案模板（3 条：稳妥/温暖/轻松）
- `getTemplateList`：获取海报模板列表（支持热更新）
- `generateCopyAI`：可选 AI 文案生成（需配置 `AI_API_URL` / `AI_API_KEY`）

**为什么不用自建 Node 服务？**
- MVP 阶段**微信云开发免运维成本低**，有免费额度
- 如果后续需要多端共用 API 或复杂业务逻辑，再迁移到自建服务（可参考 `docs/tech/Skills-Recommendations.md` 中的自建方案）

## 3. 端上核心实现拆解

### 3.1 文案生成（MVP：模板库 + 可选 AI）
- 输入：`scene`（入口场景）+ `target`（对象）
- 输出：固定 3 条：`safe/warm/light`
- 方式：
  - 模板库（默认）：本地 `copyBank` 或云函数 `getCopyTemplates`
  - AI 生成（可选）：云函数 `generateCopyAI`
- 过滤：命中敏感关键词则回退稳妥款

对应代码：`frontend/data/copyBank.js`（本地版）、`frontend/cloudfunctions/getCopyTemplates`（云模板）、`frontend/cloudfunctions/generateCopyAI`（AI）

### 3.2 海报生成（MVP：Canvas 合成）
- 输入：用户图片 + 模板配置（颜色/装饰/文字布局）
- 过程：Canvas 2D 绘制背景 → 绘制人像（裁切/圆角）→ 绘制标题/年份/署名
- 输出：`wx.canvasToTempFilePath` 导出 PNG → 保存/分享

对应代码：`frontend/pages/result/index.js`

### 3.3 头像挂件（MVP：Canvas 合成）
- 输入：用户图片
- 过程：Canvas 叠加底色 + 裁切头像 + 边框挂件
- 输出：`wx.canvasToTempFilePath` 导出 PNG

### 3.4 上传、权限与失败兜底
- 上传：`wx.chooseMedia`
- 保存权限：`wx.saveImageToPhotosAlbum`，失败提示引导授权
- 失败兜底：生成失败可 **重试 / 换模板 / 换照片**

## 4. 数据结构（与 PRD 一致）

### 4.1 Generation（生成任务）
- `id`: string（本地 uuid，后续补）
- `scene`: `moments | family_group | elders_dm`
- `target`: `grandparents | aunt_uncle | teacher_leader | partner_parents`
- `templateId`: string
- `photoCount`: number
- `createdAt`: number
- `resultPosterPath`: string（本地临时路径/缓存 key）
- `resultAvatarPath`: string
- `copyIds`: string[]

### 4.2 Copy（文案）
- `id`: string
- `scene` / `target`
- `style`: `safe | warm | light`
- `text`: string

## 5. 埋点（与 docs/metrics 对齐）

主漏斗（MVP 至少要能回答）：
- `home_view`
- `scene_select`
- `target_select`
- `photo_upload_success`
- `template_select`
- `generate_click`
- `generate_success` / `generate_fail`
- `result_view`
- 转化行为：`poster_save` / `poster_share` / `copy_click` / `avatar_save`

## 6. 开发与运行（本仓库落地方式）

### 6.1 小程序端
1. 用微信开发者工具打开目录：`frontend/`
2. 开通云开发服务（点击顶部"云开发"按钮）
3. 上传云函数（右键 `cloudfunctions/` 中的函数 → "上传并部署"）
4. 若要使用 npm 组件（如 TDesign）：
   - 在 `frontend/` 执行 `npm i`
   - 在开发者工具里点击"工具 → 构建 npm"
5. 点击"编译"运行

**详细步骤见**：`docs/tech/How-to-Run.md`

## 7. 里程碑（建议 7 天冲刺）
参考 PRD：
- D1：模板规范 + 文案库初版
- D2：Home/Flow 页面 + 状态管理
- D3：Canvas 合成（海报/头像挂件）
- D4：Result 页（保存/分享/复制）+ 失败兜底
- D5：埋点/素材合规检查
- D6：真机兼容性修复
- D7：上线准备（隐私/版权/运营物料）


