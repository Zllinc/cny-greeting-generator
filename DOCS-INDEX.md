# 📚 LZC 项目文档索引

> 最后更新：2026-01-26

本文档提供项目所有文档的分类索引，帮助快速定位所需信息。

---

## 📖 快速导航

- [产品文档](#产品文档) - 了解产品定位、需求和指标
- [技术文档](#技术文档) - 技术设计、架构和实现细节
- [使用指南](#使用指南) - 部署、配置和运行指南
- [问题排查](#问题排查) - 常见问题和解决方案
- [其他资源](#其他资源) - 资源管理和辅助工具

---

## 📋 产品文档

### 产品需求与规划
- **[MVP-PRD.md](docs/prd/MVP-PRD.md)** - 产品需求文档
  - 产品目标与定位
  - 核心功能说明
  - 用户流程设计
  - MVP 范围定义

### 信息架构
- **[IA.md](docs/ia/IA.md)** - 信息架构文档
  - 页面结构与流转
  - 导航设计
  - 内容组织

### 指标与验收
- **[Metrics-and-Acceptance.md](docs/metrics/Metrics-and-Acceptance.md)** - 指标与验收标准
  - 关键性能指标（KPI）
  - 用户行为追踪
  - 验收标准定义

---

## 🔧 技术文档

### 技术设计与架构
- **[Tech-Design.md](docs/tech/Tech-Design.md)** - 技术设计文档
  - 技术栈选型
  - 系统架构设计
  - 数据流设计
  - 安全考虑

### 推荐技能与工具
- **[Skills-Recommendations.md](docs/tech/Skills-Recommendations.md)** - 技能推荐
  - 微信小程序开发技能
  - 前端技能推荐
  - 云开发技能推荐

### AI 集成
- **[TongYi-WanXiang-Integration.md](docs/tech/TongYi-WanXiang-Integration.md)** - 通义万相集成详解
  - API 接入方式
  - 图像生成原理
  - Base64 编码处理
  - 错误处理机制

- **[DeepSeek-API-Config.md](docs/tech/DeepSeek-API-Config.md)** - DeepSeek API 配置
  - API Key 获取
  - 环境变量配置
  - 免费额度申请
  - 成本控制策略

- **[AI-Image-vs-Template.md](docs/tech/AI-Image-vs-Template.md)** - AI 生图 vs 模板对比
  - 两种方案优劣分析
  - 成本对比
  - 效果对比

### 设计改进
- **[Design-Improvements.md](docs/tech/Design-Improvements.md)** - 设计改进记录
  - UI/UX 优化历史
  - Canvas 优化
  - 文字排版改进

### 资源管理
- **[Assets-Guide.md](docs/tech/Assets-Guide.md)** - 资源管理指南
  - 代码生成装饰元素
  - 云存储使用
  - 本地资源管理
  - 上传脚本使用

---

## 📘 使用指南

### 快速开始
- **[How-to-Run.md](docs/tech/How-to-Run.md)** - 运行指南
  - 环境准备
  - 微信开发者工具安装
  - 项目编译与运行
  - 云函数部署

### 部署指南
- **[DEPLOY-STEPS.md](docs/guides/DEPLOY-STEPS.md)** - 详细部署步骤
  - 云函数上传
  - 依赖安装
  - 环境变量配置
  - 部署验证

### AI 配置指南
- **[TONGYI-QUICK-START.md](docs/guides/TONGYI-QUICK-START.md)** - 通义万相快速上手
  - 账号注册
  - API Key 生成
  - 环境配置
  - 测试验证

- **[AI-CONFIG-AND-DEBOUNCE.md](docs/guides/AI-CONFIG-AND-DEBOUNCE.md)** - AI 文案生成配置
  - DeepSeek 配置
  - 防抖机制
  - 内容多样性保证
  - 缓存策略

### 模型切换指南
- **[MODEL-SWITCH-QWEN-IMAGE-EDIT.md](docs/guides/MODEL-SWITCH-QWEN-IMAGE-EDIT.md)** - 切换到通义千问图像编辑
  - 模型对比
  - 切换原因
  - 修改步骤
  - 成本分析

- **[MODEL-SWITCH-WAN25.md](docs/guides/MODEL-SWITCH-WAN25.md)** - 切换到通义万相2.5
  - 性价比分析
  - 功能对比
  - 切换步骤
  - 注意事项

### 废弃功能（保留参考）
- **[AI-POSTER-GENERATION.md](docs/guides/AI-POSTER-GENERATION.md)** - AI 海报生成（已废弃）
  - DeepSeek + Canvas 方案
  - 实现原理
  - 为何废弃

---

## 🔍 问题排查

### 常见问题与解决方案

#### URL 访问错误
- **[URL-ERROR-FIX.md](docs/troubleshooting/URL-ERROR-FIX.md)** - 修复通义万相 API URL 错误
  - **问题**：`InvalidParameter: url error`
  - **原因**：通义万相无法访问微信云存储临时 URL
  - **解决**：转为 Base64 传递
  - **文件**：`generateNewYearImage/index.js`

#### 云函数超时
- **[TIMEOUT-FIX.md](docs/troubleshooting/TIMEOUT-FIX.md)** - 云函数超时修复
  - **问题**：`Invoking task timed out after 3 seconds`
  - **原因**：默认超时时间过短
  - **解决**：修改 `config.json` 增加超时时间
  - **文件**：各云函数的 `config.json`

#### 云控制台代码不生效
- **[CLOUD-CONSOLE-FIX.md](docs/troubleshooting/CLOUD-CONSOLE-FIX.md)** - 云控制台代码修复
  - **问题**：本地修改后云函数仍输出旧代码
  - **原因**：未重新部署
  - **解决**：上传并部署云函数

#### AI 生图质量问题
- **[PROMPT-OPTIMIZATION.md](docs/troubleshooting/PROMPT-OPTIMIZATION.md)** - 提示词优化
  - **问题 1**：面部特征改变（小女孩变中年妇女）
  - **问题 2**：背景完全替换
  - **原因**：提示词不够精确
  - **解决**：
    - 强化面部一致性描述
    - 修改背景处理策略（保留 + 添加元素）
    - 增强负向提示词
    - 关闭提示词自动改写
  - **文件**：`generateNewYearImage/index.js`

---

## 🗂️ 其他资源

### 资源文件
- **[assets/backgrounds/README.md](assets/backgrounds/README.md)** - 背景图资源说明
- **[assets/decorations/README.md](assets/decorations/README.md)** - 装饰元素说明

### 辅助脚本
- **[scripts/upload-assets.js](scripts/upload-assets.js)** - 资源上传脚本
  - 批量上传资源到云存储
  - 使用方法见脚本注释

---

## 📝 文档更新记录

### 2026-01-26
- ✅ 整理文档结构，创建 `docs/guides/` 和 `docs/troubleshooting/`
- ✅ 移动散乱的 .md 文件到对应目录
- ✅ 创建本索引文档

### 主要问题解决历程
1. **URL 错误** → Base64 转换（URL-ERROR-FIX.md）
2. **云函数超时** → 调整 timeout 配置（TIMEOUT-FIX.md）
3. **面部特征改变** → 提示词优化（PROMPT-OPTIMIZATION.md）
4. **模型选型** → wan2.5-i2i-preview（性价比最优）

---

## 🔗 快速链接

### 开发相关
- [微信开发者工具下载](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [微信云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)

### AI 服务相关
- [阿里云百炼平台](https://www.aliyun.com/product/bailian)
- [通义万相官方文档](https://help.aliyun.com/zh/model-studio/developer-reference/wanxiang-image-generation-and-editing)
- [DeepSeek API 文档](https://platform.deepseek.com/api-docs/)

---

## 💡 如何使用本索引

1. **新手入门**：按顺序阅读"产品文档" → "快速开始" → "AI 配置指南"
2. **遇到问题**：直接查看"问题排查"章节，搜索相关错误信息
3. **深入了解**：阅读"技术文档"了解架构和设计决策
4. **日常开发**：收藏"使用指南"章节，随时查阅部署和配置步骤

---

**建议**：将本文档加入浏览器书签，方便随时查阅。

