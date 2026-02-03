# Skills 推荐清单｜微信小程序（配合本产品）

> 你提到的“skill”我这里按两类理解：**(1) 必备能力点** 与 **(2) 可安装的依赖/工具**。本清单同时覆盖前端（小程序）与后端（可选）。

## 1. 小程序端核心技能（强相关）

- **Canvas 海报合成（必备）**
  - 关键 API：`canvas type="2d"`、`createSelectorQuery().fields({node,size})`、`canvasToTempFilePath`
  - 要点：适配 DPR、图片异步加载、导出清晰度、不同机型兼容

- **图片选择/裁切/压缩**
  - `wx.chooseMedia` 获取图片
  - MVP 推荐：端上裁切（圆形/圆角矩形）+ 模板叠加
  - 进阶：封装 Cropper 组件、统一头像挂件叠加逻辑

- **保存与权限处理**
  - `wx.saveImageToPhotosAlbum` + 授权/拒绝兜底流程

- **分享链路**
  - `button open-type="share"` + `onShareAppMessage`
  - 分享图：可用 `imageUrl` 指向导出的海报临时路径（注意兼容性）

- **本地缓存与作品记录**
  - `wx.setStorageSync` 缓存最近 20 条生成记录

- **埋点设计与漏斗分析**
  - 事件：`home_view/scene_select/.../generate_success/...`
  - 字段：`scene/target/templateId/photoCount/durationMs`

- **AI 文案生成（可选）**
  - 使用云函数接入外部模型 API（OpenAI 风格接口）
  - 失败时回退模板文案，保证稳定性

## 2. 前端"可安装 skills"（推荐依赖）

已在 `frontend/package.json` 预置（你执行 `npm i` 即可安装）：
- **UI 组件库**：`tdesign-miniprogram`
- **类型提示**：`miniprogram-api-typings`
- **工程化**：`eslint`、`prettier`、`eslint-config-prettier`
- **发布/CI（可选）**：`miniprogram-ci`（后续做自动上传/预览）

你也可以按团队偏好替换：
- UI：Vant Weapp / WeUI
- 状态管理：MobX（`mobx-miniprogram`）/ 简单 store 自研
- 埋点：企业内部 SDK / 自建上报

## 3. 后端设计技能（可选，但建议掌握）

- **配置热更新**
  - 模板/文案：按版本号、灰度、A/B 下发
  - 缓存策略：端上缓存 + ETag/版本字段

- **轻量数据分析**
  - 接入 `wx.reportAnalytics` 或自建 `/events` 上报
  - 优先回答 PRD 的北极星：分享触发率、生成成功率、P50 完成时长

- **安全与合规**
  - 图片默认不上传；若上传必须有明示、保留时长、删除机制
  - 素材版权台账

## 4. 后端"可安装 skills"（微信云开发）

本项目采用 **微信云开发**（免运维、低成本）：

**云函数**（已在 `frontend/cloudfunctions/` 中提供示例）：
- `getCopyTemplates`：获取文案模板（3 条：稳妥/温暖/轻松）
- `getTemplateList`：获取海报模板列表（支持热更新）

**云函数依赖**（每个云函数的 `package.json`）：
- `wx-server-sdk`：微信云开发 SDK（版本 `~3.0.0`）

**如何安装云函数依赖**：
1. 在微信开发者工具中，右键云函数文件夹
2. 选择"上传并部署：云端安装依赖"
3. 云端会自动 `npm install`

**如果后续需要自建 Node 服务**：
- 可参考 Fastify + Zod + TypeScript 方案（轻量、类型安全）
- 部署到阿里云/腾讯云/Vercel 等
- 详见：`docs/tech/Tech-Design.md` 中的自建方案说明


