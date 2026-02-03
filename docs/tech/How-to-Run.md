# 如何运行"春节拜年内容工厂"小程序

本文档提供详细的**从零开始运行**步骤，包括微信开发者工具的下载、项目导入、云开发配置、运行调试等。

---

## 一、前置准备

### 1.1 下载并安装微信开发者工具

**官方下载地址**：
👉 https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

**选择对应平台下载**：
- macOS：下载 `.dmg` 安装包（Intel / Apple Silicon 通用）
- Windows：下载 `.exe` 安装包
- Linux：下载 `.deb` 或 `.rpm` 包

**安装步骤**：
1. 下载完成后，双击安装包
2. 拖动到"应用程序"文件夹（macOS）或按提示安装（Windows）
3. 打开"微信开发者工具"，使用微信扫码登录

---

### 1.2 确保项目依赖已安装（npm 组件）

```bash
cd /Users/cunzili/Desktop/lzc/frontend
npm install
```

> **说明**：这会安装 TDesign 组件库等前端依赖，首次运行必须执行。

---

## 二、导入项目到微信开发者工具

### 2.1 打开微信开发者工具

1. 启动"微信开发者工具"（如果是首次使用，需要微信扫码登录）
2. 登录成功后，会看到项目列表界面

### 2.2 导入项目

1. 点击左侧的 **"+"号**（或点击"导入项目"）
2. 在弹出的窗口中填写：

| 字段 | 填写内容 |
|------|---------|
| **项目目录** | 点击"选择"，定位到 `/Users/cunzili/Desktop/lzc/frontend` |
| **AppID** | 选择"测试号"（或输入你的正式小程序 AppID） |
| **项目名称** | `春节拜年内容工厂` |
| **后端服务** | 选择"微信云开发"（默认） |

3. 点击**"导入"**按钮

### 2.3 成功后的界面

导入成功后，你会看到：
- **左侧**：项目目录树（`pages/`、`utils/`、`cloudfunctions/` 等）
- **中间**：代码编辑器
- **右侧**：模拟器（显示小程序界面）

---

## 三、开通并配置云开发（首次必做）

### 3.1 为什么需要云开发？

本项目使用**微信云开发**作为后端服务，用于：
- 存储文案模板库（云数据库）
- 托管海报模板素材（云存储）
- 提供云函数接口（如 `getCopyTemplates`、`getTemplateList`）

### 3.2 开通云开发服务

1. 在微信开发者工具顶部，点击 **"云开发"** 按钮（图标像云朵）
2. 首次点击会提示"开通云开发服务"，点击**"开通"**
3. 阅读并同意服务条款
4. 选择云开发套餐：
   - **免费版**：适合开发测试（5GB 存储、2GB 流量/月）
   - **付费版**：按需选择（暂不需要）
5. 填写环境名称（例如 `prod-2026` 或 `test-env`）
6. 点击**"确定"**，等待环境初始化（约 1-2 分钟）

### 3.3 确认云环境已创建

初始化完成后，你会看到**云开发控制台**，包括：
- **数据库**：可以创建集合（Collection）存储数据
- **存储**：可以上传文件（图片、模板等）
- **云函数**：列出当前已部署的云函数

---

## 四、上传云函数（可选，用于热更新/AI 文案）

> **说明**：如果暂时不需要热更新功能，可以跳过此步骤，小程序会使用本地 `data/copyBank.js` 的文案库。

### 4.1 上传 `getCopyTemplates` 云函数

1. 在左侧目录树中找到 `cloudfunctions/getCopyTemplates`
2. **右键点击** `getCopyTemplates` 文件夹
3. 选择 **"上传并部署：云端安装依赖"**
4. 等待上传完成（首次上传约 10-20 秒）
5. 控制台会显示"上传成功"

### 4.2 上传 `getTemplateList` 云函数

同样操作：
1. 右键 `cloudfunctions/getTemplateList`
2. 选择"上传并部署：云端安装依赖"
3. 等待成功提示

### 4.3 上传 `generateCopyAI` 云函数（可选）

> 若你希望使用 AI 文案，请上传该云函数并配置环境变量（见下一节）。

1. 右键 `cloudfunctions/generateCopyAI`
2. 选择"上传并部署：云端安装依赖"
3. 等待成功提示
### 4.4 验证云函数是否部署成功

1. 点击顶部"云开发"按钮，进入云开发控制台
2. 切换到"云函数"标签
3. 应该能看到以下云函数：
   - `getCopyTemplates`
   - `getTemplateList`
   - `generateCopyAI`（可选）
4. 状态显示为"部署成功"

---

## 五、配置 AI 文案（可选）

> AI 调用需要外部模型接口。你可以接入任意 OpenAI 风格的 API。  
> 未配置时会自动回退模板文案，不影响使用。

**📖 详细配置指南请阅读**：[DeepSeek-API-Config.md](./DeepSeek-API-Config.md)

### 5.1 快速配置步骤

**推荐使用 DeepSeek**（免费额度 500 万 tokens）：

1. 访问 [DeepSeek 开放平台](https://platform.deepseek.com/) 注册并获取 API Key
2. 在云开发控制台 → 云函数 → `generateCopyAI` → "环境变量"中添加：
   - `AI_API_URL`: `https://api.deepseek.com/chat/completions`
   - `AI_API_KEY`: 你的 DeepSeek API Key（`sk-` 开头）
3. 保存后重新部署 `generateCopyAI` 云函数

**兼容其他 OpenAI 风格的 API**：
- Groq（免费，速度快）
- 阿里通义千问
- 百度文心一言
- 腾讯混元

### 5.2 验证配置

1. Flow 页面打开"AI 生成文案"开关
2. 进入 Result 页面，文案来源显示为 **AI 生成**
3. 如果显示"云端模板"或"本地模板"，检查云函数日志排查问题

---

## 六、构建 npm 组件（使用 TDesign UI）

### 6.1 为什么需要构建 npm？

本项目使用了 **TDesign 微信小程序组件库**（在 `package.json` 中声明），需要通过"构建 npm"将 `node_modules` 中的组件转换为小程序可识别的格式。

### 6.2 构建步骤

1. 在微信开发者工具顶部菜单，点击 **"工具"**
2. 选择 **"构建 npm"**
3. 等待构建完成（约 5-10 秒）
4. 成功后，左侧目录树会出现 `miniprogram_npm/` 文件夹

### 6.3 如果构建失败

可能原因及解决方法：
- **未安装依赖**：回到第一步，执行 `npm install`
- **project.config.json 配置错误**：确保 `"setting"` 中有 `"packNpmManually": false`

---

## 七、编译并运行

### 7.1 首次编译

1. 点击顶部的 **"编译"** 按钮（或快捷键 `Cmd+B` / `Ctrl+B`）
2. 等待编译完成（约 2-3 秒）
3. 右侧模拟器会显示小程序首页：
   - 三个入口卡片：**发朋友圈** / **发家族群** / **发给长辈**

### 7.2 在模拟器中测试

**首页（Home）**：
- 点击任意入口卡片（如"发朋友圈"）
- 跳转到 Flow 页面

**Flow 页面**：
- **Step 1**：选择对象（如"爷爷奶奶"）
- **Step 2**：点击"上传照片"（模拟器中可以选择本地图片）
- **Step 3**：选择模板（国潮剪纸/新中式/像素喜庆）
- **Step 4**：点击"一键生成"

**Result 页面**：
- 查看生成的海报预览（Canvas 合成）
- 查看生成的头像挂件（Canvas 合成）
- 查看生成的 3 条文案（可点击"复制"）
- 点击"保存到相册"（模拟器中会模拟保存）

### 7.3 真机调试（推荐）

模拟器无法完全模拟真实环境（如图片上传、Canvas 性能），建议真机调试：

1. 点击顶部的 **"预览"** 按钮
2. 会弹出二维码
3. 使用微信扫码（需与登录开发者工具的微信一致）
4. 手机会自动打开小程序预览版

---

## 八、常见问题排查

### 8.1 编译报错："sitemap.json 不存在"

**解决**：确保 `frontend/sitemap.json` 文件存在，内容如下：

```json
{
  "rules": [
    {
      "action": "allow",
      "page": "*"
    }
  ]
}
```

### 8.2 云函数调用失败："cloud.callFunction is not a function"

**原因**：未开通云开发或未初始化云环境。

**解决**：
1. 确保已完成"第三步：开通云开发"
2. 在 `app.js` 中确认云初始化代码（默认使用当前云环境）：

```javascript
wx.cloud.init({
  traceUser: true
})
```

### 8.3 模拟器显示空白

**原因**：可能是页面路由配置错误或首页代码有误。

**排查**：
1. 打开"调试器"（右下角"Console"标签）
2. 查看是否有报错信息
3. 确认 `app.json` 中 `"pages"` 的首页路径是否正确

### 8.4 构建 npm 后找不到组件

**解决**：
1. 确保 `package.json` 中有 `tdesign-miniprogram` 依赖
2. 重新执行：`npm install`
3. 再次"构建 npm"

---

## 九、微信开发者工具界面说明

### 9.1 顶部菜单栏

| 按钮 | 功能 |
|------|------|
| **编译** | 重新编译小程序代码 |
| **预览** | 生成二维码，手机扫码真机调试 |
| **真机调试** | 直接在手机上调试并查看日志 |
| **上传** | 上传代码到微信公众平台（正式发布前） |
| **云开发** | 打开云开发控制台 |

### 9.2 左侧目录树

- **pages/**：页面代码（home、flow、result、legal）
- **utils/**：工具函数（枚举、存储、埋点等）
- **data/**：本地数据（文案库）
- **cloudfunctions/**：云函数代码
- **app.js**：小程序入口文件
- **app.json**：全局配置（页面路由、窗口样式等）

### 9.3 右侧模拟器

- **上方工具栏**：切换设备型号（iPhone X / 小米 / 等）
- **模拟器窗口**：实时预览小程序界面
- **下方调试器**：查看 Console 日志、Network 请求、Storage 数据等

---

## 九、下一步建议

### 9.1 添加真实素材

当前模板和图片都是占位，建议：
1. 将海报模板图片上传到**云存储**（云开发控制台 → 存储）
2. 修改 `cloudfunctions/getTemplateList/index.js`，将 `thumbnail` 和 `layers` 改为真实云存储路径
3. 在小程序中调用云函数获取模板列表

### 9.2 完善 Canvas 合成逻辑

目前 `pages/result/index.js` 中的 Canvas 合成是占位代码，需要：
1. 实现真实的图片叠加逻辑（背景 + 装饰 + 用户照片 + 文案）
2. 处理不同分辨率的适配
3. 优化性能（避免卡顿）

### 9.3 埋点集成

在关键操作位置调用 `utils/analytics.js` 的埋点方法：
- 进入首页：`track('home_view')`
- 选择场景：`track('scene_select', { scene: 'moments' })`
- 生成成功：`track('generate_success', { templateId: 'xxx' })`

---

## 十、附录：微信开发者工具快捷键

| 功能 | macOS | Windows |
|------|-------|---------|
| 编译 | `Cmd + B` | `Ctrl + B` |
| 保存 | `Cmd + S` | `Ctrl + S` |
| 搜索文件 | `Cmd + P` | `Ctrl + P` |
| 格式化代码 | `Shift + Option + F` | `Shift + Alt + F` |
| 打开调试器 | `Cmd + Option + I` | `Ctrl + Shift + I` |

---

**如有问题，请查阅**：
- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [微信云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)
- [TDesign 组件库文档](https://tdesign.tencent.com/miniprogram/overview)

