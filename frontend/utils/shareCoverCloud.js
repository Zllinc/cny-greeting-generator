/**
 * 从云存储获取分享封面图
 * 
 * 使用方式：
 * 1. 将 share-cover.png 上传到云存储（路径：share-covers/share-cover.jpg）
 * 2. 在云开发控制台获取文件 ID（格式：cloud://xxx/share-covers/share-cover.jpg）
 * 3. 将文件 ID 配置到 app.js 的 globalData.shareCoverFileID
 * 4. 调用 getShareCoverUrl() 获取临时 URL
 */

const CACHE_KEY = 'share_cover_url_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24小时缓存

/**
 * 从云存储获取分享封面图的临时 URL
 * @param {string} fileID - 云存储文件 ID（格式：cloud://xxx/xxx.jpg）
 * @returns {Promise<string>} 临时 URL
 */
async function getShareCoverUrl(fileID) {
  if (!fileID) {
    console.warn('⚠️ [shareCoverCloud] 未配置 shareCoverFileID');
    return '';
  }

  // 检查缓存
  try {
    const cached = wx.getStorageSync(CACHE_KEY);
    if (cached && cached.url && cached.expireAt > Date.now()) {
      console.log('✅ [shareCoverCloud] 使用缓存:', cached.url);
      return cached.url;
    }
  } catch (e) {
    // 忽略缓存错误
  }

  try {
    console.log('🔍 [shareCoverCloud] 开始获取临时 URL, fileID:', fileID);
    
    // ✅ 优先使用云函数获取（解决权限问题）
    try {
      const res = await wx.cloud.callFunction({
        name: 'getShareCoverUrl',
        data: { fileID }
      });

      console.log('🔍 [shareCoverCloud] 云函数返回:', res);

      if (res.result && res.result.success && res.result.tempFileURL) {
        const tempUrl = res.result.tempFileURL;
        
        // 缓存结果（24小时）
        try {
          wx.setStorageSync(CACHE_KEY, {
            url: tempUrl,
            expireAt: Date.now() + CACHE_DURATION
          });
        } catch (e) {
          console.warn('⚠️ [shareCoverCloud] 缓存失败:', e);
        }

        console.log('✅ [shareCoverCloud] 通过云函数获取成功:', tempUrl);
        return tempUrl;
      } else {
        console.warn('⚠️ [shareCoverCloud] 云函数返回失败:', res.result);
      }
    } catch (cloudFuncError) {
      console.warn('⚠️ [shareCoverCloud] 云函数调用失败，尝试直接获取:', cloudFuncError);
    }

    // 降级方案：直接使用 wx.cloud.getTempFileURL（可能遇到权限问题）
    const res = await wx.cloud.getTempFileURL({
      fileList: [fileID]
    });

    console.log('🔍 [shareCoverCloud] getTempFileURL 返回:', res);

    if (!res.fileList || res.fileList.length === 0) {
      console.warn('⚠️ [shareCoverCloud] fileList 为空');
      return '';
    }

    const fileInfo = res.fileList[0];
    console.log('🔍 [shareCoverCloud] fileInfo:', fileInfo);

    // 检查是否有错误
    if (fileInfo.errMsg && fileInfo.errMsg !== 'ok' && fileInfo.errMsg !== 'cloud.getTempFileURL:ok') {
      console.error('❌ [shareCoverCloud] 获取失败:', fileInfo.errMsg);
      return '';
    }

    const tempUrl = fileInfo.tempFileURL;
    
    if (!tempUrl) {
      console.warn('⚠️ [shareCoverCloud] tempFileURL 为空, fileInfo:', fileInfo);
      return '';
    }
    
    // 缓存结果（24小时）
    try {
      wx.setStorageSync(CACHE_KEY, {
        url: tempUrl,
        expireAt: Date.now() + CACHE_DURATION
      });
    } catch (e) {
      console.warn('⚠️ [shareCoverCloud] 缓存失败:', e);
    }

    console.log('✅ [shareCoverCloud] 直接获取成功:', tempUrl);
    return tempUrl;
  } catch (error) {
    console.error('❌ [shareCoverCloud] 获取失败:', error);
    return '';
  }
}

/**
 * 清除缓存（用于更新图片后强制刷新）
 */
function clearCache() {
  try {
    wx.removeStorageSync(CACHE_KEY);
    console.log('✅ [shareCoverCloud] 缓存已清除');
  } catch (e) {
    // 忽略错误
  }
}

module.exports = {
  getShareCoverUrl,
  clearCache
};


