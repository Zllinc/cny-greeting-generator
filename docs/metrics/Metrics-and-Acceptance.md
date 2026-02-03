# 埋点指标与验收标准｜春节拜年内容工厂（MVP）

## 1. 目标
MVP 的数据目标不是“长期留存”，而是快速回答：
- 哪个入口场景最强、最易传播？
- 用户是否能在 30 秒内完成出图？
- 出图后是否发生分享/保存/复制（传播闭环是否成立）？

---

## 2. 核心指标（North Star）
- **分享触发率（Share Rate）**：
  - 定义：进入 Result 后发生任一分享行为（分享给好友/群/生成分享卡片）的人数 / 进入 Result 的人数
  - 目标：≥ 20%（春节内容工具的合理门槛）

---

## 3. 漏斗指标（必须）

### 3.1 主漏斗
1. `home_view`
2. `scene_select`（3 入口）
3. `target_select`（4 对象）
4. `photo_upload_success`
5. `template_select`
6. `generate_click`
7. `generate_success`
8. `result_view`
9. 转化行为（至少一种）：`poster_save` / `poster_share` / `copy_click` / `avatar_save`

### 3.2 关键转化率口径
- **生成成功率**：`generate_success / generate_click`（目标 ≥ 95%）
- **结果到分享率**：`poster_share / result_view`
- **结果到保存率**：`poster_save / result_view`
- **结果到复制率**：`copy_click / result_view`
- **完成时长**：从 `scene_select` 到 `generate_success` 的耗时（目标 ≤ 30s，P50）

---

## 4. 事件设计（建议字段）

### 4.1 `scene_select`
- `scene`: `moments | family_group | elders_dm`

### 4.2 `target_select`
- `target`: `grandparents | aunt_uncle | teacher_leader | partner_parents`

### 4.3 `photo_upload_success`
- `photoCount`: `1|2|3|4`
- `source`: `album | camera`

### 4.4 `template_select`
- `templateId`: string
- `templateGroup`: `papercut | chinese | pixel`

### 4.5 `generate_success` / `generate_fail`
- `templateId`
- `photoCount`
- `failReason`（仅 fail）：`decode_error | canvas_error | unknown`
- `durationMs`：生成耗时

### 4.6 Result 行为
- `poster_save`
- `poster_share`（可含 `shareTo`: `friend|group` 若可得）
- `avatar_save`
- `copy_click`（含 `copyStyle`: `safe|warm|light`）

---

## 5. 验收标准（按“可上线”定义）

### 5.1 功能验收
- 三个入口（朋友圈/家族群/发给长辈）均可完整走通主流程
- 至少 8 套模板可用（每组至少 2 套）
- Result 页稳定出现：
  - 海报预览 + 保存/分享按钮可用
  - 文案 3 条 + 复制按钮可用
  - 头像挂件预览 + 保存可用
- 失败兜底明确：
  - 上传失败能重试
  - 生成失败能重试/换模板/换照片

### 5.2 质量验收
- 出图清晰（不糊、不拉伸、不明显锯齿）
- 主流程完成耗时 P50 ≤ 30s（测试环境）
- 兼容性：覆盖主流 iOS/Android 微信版本（至少 6 台真机/主流机型）

### 5.3 合规验收
- 模板素材、字体、贴纸均有可商用来源记录
- 隐私说明可见：强调“图片仅用于生成，不做身份识别；MVP 默认本地处理/不上传（若实际有上传需明确）”


