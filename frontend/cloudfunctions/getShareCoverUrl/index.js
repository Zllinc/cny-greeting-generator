/**
 * 获取分享封面图的临时 URL（云函数版本）
 * 
 * 使用云函数获取临时 URL 可以避免权限问题
 * 因为云函数有更高的权限访问云存储
 */

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

exports.main = async (event, context) => {
  const { fileID } = event;

  if (!fileID) {
    return {
      success: false,
      message: '请提供 fileID'
    };
  }

  try {
    // 使用云函数获取临时 URL（云函数有更高权限）
    const res = await cloud.getTempFileURL({
      fileList: [fileID]
    });

    if (!res.fileList || res.fileList.length === 0) {
      return {
        success: false,
        message: '获取临时 URL 失败',
        error: 'fileList 为空'
      };
    }

    const fileInfo = res.fileList[0];

    // 检查是否有错误
    if (fileInfo.errMsg && fileInfo.errMsg !== 'ok' && fileInfo.errMsg !== 'cloud.getTempFileURL:ok') {
      return {
        success: false,
        message: '获取临时 URL 失败',
        error: fileInfo.errMsg,
        fileInfo: fileInfo
      };
    }

    const tempUrl = fileInfo.tempFileURL;

    if (!tempUrl) {
      return {
        success: false,
        message: '临时 URL 为空',
        error: fileInfo.errMsg || 'unknown',
        fileInfo: fileInfo
      };
    }

    return {
      success: true,
      tempFileURL: tempUrl,
      message: '获取成功'
    };

  } catch (error) {
    console.error('获取临时 URL 失败:', error);
    return {
      success: false,
      message: '获取失败',
      error: error.message
    };
  }
};

