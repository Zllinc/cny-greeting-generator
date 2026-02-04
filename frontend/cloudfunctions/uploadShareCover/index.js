/**
 * 上传分享封面图到云存储
 * 
 * 注意：此云函数主要用于管理员上传固定资源
 * 对于用户上传的图片，建议直接使用前端 wx.cloud.uploadFile
 */

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

exports.main = async (event, context) => {
  const { fileContent, cloudPath, fileName } = event;

  try {
    // 方式 1：如果前端传的是 Base64
    if (fileContent && fileContent.startsWith('data:')) {
      // 提取 Base64 数据
      const base64Data = fileContent.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');
      
      // 上传到云存储
      const result = await cloud.uploadFile({
        cloudPath: cloudPath || `share-covers/${fileName || Date.now()}.jpg`,
        fileContent: buffer
      });

      return {
        success: true,
        fileID: result.fileID,
        message: '上传成功'
      };
    }

    // 方式 2：如果前端传的是临时文件路径（需要先下载）
    if (fileContent && fileContent.startsWith('http')) {
      // 注意：云函数无法直接访问网络 URL，需要前端先下载再传 Base64
      return {
        success: false,
        message: '请使用 Base64 格式上传，或直接使用 wx.cloud.uploadFile'
      };
    }

    return {
      success: false,
      message: '请提供 fileContent (Base64) 和 cloudPath'
    };

  } catch (error) {
    console.error('上传失败:', error);
    return {
      success: false,
      message: error.message || '上传失败'
    };
  }
};


