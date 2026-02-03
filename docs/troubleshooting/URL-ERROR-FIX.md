# 修复通义万相 API URL 错误

## 📅 修复时间
2026-01-26

## 🔍 问题描述

### 错误信息
```
InvalidParameter
url error, please check url！
```

### 错误原因
通义万相 API 无法访问微信云存储的临时 URL：
```
https://636c-cloud1-9ge3zxvo98f0919b-1398655409.tcb.qcloud.la/user-photos/...?sign=...&t=...
```

这是微信云存储生成的带签名的临时访问链接，通义万相 API 服务器：
1. ❌ 无法访问微信云存储域名
2. ❌ 可能不支持带签名参数的 URL
3. ❌ 需要公网可直接访问的 URL

---

## ✅ 解决方案：转为 Base64 传递

根据通义万相官方文档，API 支持 **Base64 编码的图片**。

### 修改内容

#### 1. 新增函数：`downloadImageAsBase64`
在云函数中添加下载图片并转为 Base64 的功能：

```javascript
/**
 * 下载图片并转为 Base64
 * 解决通义万相 API 无法访问微信云存储临时 URL 的问题
 */
function downloadImageAsBase64(imageUrl) {
  return new Promise((resolve, reject) => {
    console.log("📥 开始下载图片:", imageUrl);
    const u = new URL(imageUrl);
    
    const options = {
      hostname: u.hostname,
      port: 443,
      path: u.pathname + u.search,
      method: "GET"
    };
    
    const req = https.request(options, (res) => {
      const chunks = [];
      
      res.on("data", (chunk) => {
        chunks.push(chunk);
      });
      
      res.on("end", () => {
        try {
          const buffer = Buffer.concat(chunks);
          const base64 = buffer.toString("base64");
          const mimeType = res.headers["content-type"] || "image/jpeg";
          const dataUri = `data:${mimeType};base64,${base64}`;
          
          console.log(`✅ 图片下载成功，大小: ${(buffer.length / 1024).toFixed(2)} KB`);
          resolve(dataUri);
        } catch (e) {
          reject(new Error(`Base64 转换失败: ${e.message}`));
        }
      });
    });
    
    req.on("error", reject);
    req.end();
  });
}
```

#### 2. 修改 API 调用函数
将 `callWanx25ImageEditAPI` 的参数从 `imageUrl` 改为 `imageBase64`：

```javascript
async function callWanx25ImageEditAPI(imageBase64, prompt) {
  const payload = {
    model: "wan2.5-i2i-preview",
    input: {
      messages: [
        {
          role: "user",
          content: [
            {
              image: imageBase64  // ✅ 传递 Base64 编码（data:image/jpeg;base64,...）
            },
            {
              text: prompt
            }
          ]
        }
      ]
    },
    // ...
  };
  // ...
}
```

#### 3. 修改主函数流程
在调用 API 之前，先下载图片并转为 Base64：

```javascript
try {
  // 3. 下载图片并转为 Base64
  console.log("📥 下载图片并转为 Base64...");
  const imageBase64 = await downloadImageAsBase64(imageUrl);
  
  // 4. 构建提示词
  const prompt = buildPrompt(scene, target);
  
  // 5. 调用通义万相2.5图像编辑 API
  const apiRes = await callWanx25ImageEditAPI(imageBase64, prompt);
  
  // 6. 处理响应
  // ...
}
```

---

## 📊 技术细节

### Base64 编码格式
生成的 Base64 字符串格式为：
```
data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...
```

这是标准的 Data URI 格式，包含：
- MIME 类型：`image/jpeg` 或 `image/png`
- 编码方式：`base64`
- 实际数据：Base64 编码的图片二进制数据

### 图片大小限制
- 通义万相官方文档限制：图片不超过 **10MB**
- Base64 编码后体积会增加约 33%
- 建议原图大小控制在 **7MB** 以内

---

## 🚀 部署步骤

### 1️⃣ 重新部署云函数（必须！）
```
在微信开发者工具中：
frontend/cloudfunctions/generateNewYearImage
右键 → 上传并部署：云端安装依赖
```

### 2️⃣ 测试
1. 编译小程序
2. 清除缓存
3. 上传照片并生成
4. 观察云函数日志，应该看到：
   ```
   📥 开始下载图片: https://...
   ✅ 图片下载成功，大小: 123.45 KB
   🎨 调用通义万相2.5图像编辑 API
   📷 输入图片: Base64 编码（已转换）
   ✅ 生成成功: https://dashscope-result-...
   ```

---

## ✅ 预期效果
- ✅ 不再报 `url error` 错误
- ✅ AI 能够成功接收并处理图片
- ✅ 生成符合预期的拜年图片
- ⚠️ 云函数执行时间会增加（需下载图片）
- ⚠️ 内存使用会增加（Base64 编码）

---

## 📚 相关文档
- [通义万相官方文档 - Base64 编码规范](https://help.aliyun.com/zh/model-studio/developer-reference/image-base64-encoding)
- [通义万相 API 错误码](https://help.aliyun.com/zh/model-studio/error-code)

---

## ⚠️ 注意事项
- 确保云函数有足够的内存（256MB 应该足够）
- 如果图片很大，可能会增加处理时间
- Base64 编码后的字符串很长，日志中不会完整打印

