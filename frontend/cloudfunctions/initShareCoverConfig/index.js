/**
 * 初始化分享封面图配置
 * 
 * 使用方法：
 * 1. 部署此云函数
 * 2. 在云开发控制台调用，传入 fileID 参数
 * 3. 或直接修改下面的 DEFAULT_FILE_ID 后部署
 */

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const COLLECTION = 'app_config';
const CONFIG_KEY = 'share_cover_file_id';

// ✅ 在这里填写你的文件 ID（部署后调用此云函数会自动创建配置）
// 你的文件 ID：cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png
const DEFAULT_FILE_ID = 'cloud://cloud1-9ge3zxvo98f0919b.636c-cloud1-9ge3zxvo98f0919b-1398655409/share-covers/share-cover.png';

exports.main = async (event, context) => {
  const fileID = event.fileID || DEFAULT_FILE_ID;

  try {
    // 先尝试获取，如果不存在则添加，存在则更新
    const docRef = db.collection(COLLECTION).doc(CONFIG_KEY);
    
    // 尝试获取现有记录
    const getRes = await docRef.get().catch(() => ({ data: null }));
    
    if (getRes.data) {
      // 记录存在，使用 update 更新
      await docRef.update({
        data: {
          value: fileID,
          updatedAt: new Date()
        }
      });
    } else {
      // 记录不存在，使用 set 创建（需要指定 data 字段）
      await docRef.set({
        data: {
          value: fileID,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    }

    return {
      success: true,
      message: '配置初始化成功',
      fileID: fileID
    };

  } catch (error) {
    // 如果集合不存在，返回提示
    if (error.errCode === -1 || error.message.includes('collection')) {
      return {
        success: false,
        message: '请先在云开发控制台创建 app_config 集合',
        error: error.message,
        hint: '步骤：云开发控制台 → 数据库 → 点击"+" → 集合名称：app_config → 确定'
      };
    }

    console.error('初始化配置失败:', error);
    return {
      success: false,
      message: '初始化失败',
      error: error.message
    };
  }
};

