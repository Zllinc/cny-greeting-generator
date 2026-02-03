const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

const COLLECTION = "ai_image_quota";
const TOTAL_PER_TIME = 1;

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function calcQuota(doc) {
  const used = Math.max(0, Number(doc?.used || 0));
  const shareAvailable = !!doc?.shareAvailable;
  const total = TOTAL_PER_TIME;
  const remaining = shareAvailable ? 1 : 0;
  return {
    used,
    total,
    remaining,
    shareBonusGranted: shareAvailable, // 兼容旧字段
    day: doc?.day || todayKey()
  };
}

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const day = todayKey();

  try {
    const res = await db.runTransaction(async (tx) => {
      const queryRes = await tx
        .collection(COLLECTION)
        .where({ openid: OPENID, day })
        .limit(1)
        .get();

      let doc = queryRes?.data?.[0] || null;
      if (!doc) {
        const created = {
          openid: OPENID,
          day,
          used: 0,
        shareAvailable: false,
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        };
        const addRes = await tx.collection(COLLECTION).add({ data: created });
        doc = { ...created, _id: addRes._id };
      }

      const q0 = calcQuota(doc);
      if (q0.remaining <= 0) {
        return { success: false, reason: "quota_exhausted", quota: q0 };
      }

      await tx
        .collection(COLLECTION)
        .doc(doc._id)
        .update({
          data: {
            used: _.inc(1),
            shareAvailable: false,
            updatedAt: db.serverDate()
          }
        });

      const afterRes = await tx.collection(COLLECTION).doc(doc._id).get();
      const q1 = calcQuota(afterRes?.data);
      return { success: true, quota: q1 };
    });

    return res;
  } catch (e) {
    console.error("❌ [aiQuotaConsume] error:", e);
    return { success: false, error: e?.message || String(e) };
  }
};


