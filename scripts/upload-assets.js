/**
 * 批量上传素材到云存储
 * 
 * 使用方法：
 * 1. 将素材图片放到 assets/backgrounds/ 目录下
 * 2. npm install wx-server-sdk
 * 3. node scripts/upload-assets.js
 */

const cloud = require('wx-server-sdk');
const fs = require('fs');
const path = require('path');

// 初始化云开发（需要在本地配置环境变量）
cloud.init({
  env: 'cloud1-9ge3zxvo98f0919b' // 你的云环境 ID
});

const assetsDir = path.join(__dirname, '../assets/backgrounds');
const cloudPath = 'templates/backgrounds/'; // 云存储路径前缀

async function uploadFile(localPath, cloudFilePath) {
  try {
    const result = await cloud.uploadFile({
      cloudPath: cloudFilePath,
      fileContent: fs.createReadStream(localPath)
    });
    console.log(`✅ 上传成功: ${cloudFilePath} -> ${result.fileID}`);
    return result.fileID;
  } catch (e) {
    console.error(`❌ 上传失败: ${cloudFilePath}`, e);
    return null;
  }
}

async function main() {
  if (!fs.existsSync(assetsDir)) {
    console.error(`❌ 目录不存在: ${assetsDir}`);
    console.log('请先创建 assets/backgrounds/ 目录并放入素材图片');
    return;
  }

  const files = fs.readdirSync(assetsDir).filter(f => /\.(png|jpg|jpeg)$/i.test(f));
  
  if (files.length === 0) {
    console.log('⚠️ 未找到图片文件（支持 .png / .jpg / .jpeg）');
    return;
  }

  console.log(`📦 准备上传 ${files.length} 个文件...\n`);

  const results = [];
  for (const file of files) {
    const localPath = path.join(assetsDir, file);
    const cloudFilePath = cloudPath + file;
    const fileID = await uploadFile(localPath, cloudFilePath);
    if (fileID) {
      results.push({ filename: file, fileID });
    }
  }

  console.log(`\n✅ 上传完成！成功 ${results.length} / ${files.length}`);
  console.log('\n文件 ID 列表：');
  results.forEach(({ filename, fileID }) => {
    console.log(`  ${filename}: ${fileID}`);
  });
  
  // 生成配置文件
  const config = results.reduce((acc, { filename, fileID }) => {
    const name = path.basename(filename, path.extname(filename));
    acc[name] = fileID;
    return acc;
  }, {});
  
  const configPath = path.join(__dirname, '../frontend/data/assetConfig.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
  console.log(`\n💾 配置文件已生成: ${configPath}`);
}

main().catch(console.error);

