/**
 * 获取分享封面图配置
 * 
 * 从云数据库读取分享封面图的文件ID
 * 管理员可以通过云数据库直接修改，无需重新编译代码
 */

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const COLLECTION = 'app_config'; // 配置集合名称
const CONFIG_KEY = 'share_cover_file_id'; // 配置键名

exports.main = async (event, context) => {
  try {
    // 从云数据库读取配置
    const res = await db.collection(COLLECTION)
      .doc(CONFIG_KEY)
      .get();

    if (res.data && res.data.value) {
      return {
        success: true,
        fileID: res.data.value,
        message: '获取成功'
      };
    }

    // 如果数据库中没有配置，返回默认值（可选）
    // 或者返回空，让前端使用 Canvas 生成
    return {
      success: true,
      fileID: '', // 空值表示使用 Canvas 生成
      message: '未配置，使用默认生成'
    };

  } catch (error) {
    console.error('获取分享封面配置失败:', error);
    
    // 如果集合不存在或读取失败，返回空值（降级方案）
    return {
      success: true,
      fileID: '', // 降级：使用 Canvas 生成
      message: '读取失败，使用默认生成',
      error: error.message
    };
  }
};


