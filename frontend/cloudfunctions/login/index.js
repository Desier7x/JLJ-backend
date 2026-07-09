// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data, openid } = event

  switch (action) {
    case 'saveUser':
      return await saveUser(openid, data)
    case 'getUser':
      return await getUser(openid)
    case 'saveBeasts':
      return await saveBeasts(openid, data)
    case 'getBeasts':
      return await getBeasts(openid)
    case 'updateExp':
      return await updateExp(openid, data)
    default:
      return { success: false, error: 'Unknown action' }
  }
}

// 保存用户信息
async function saveUser(openid, userData) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          ...userData,
          updateTime: db.serverDate()
        }
      })
    } else {
      await db.collection('users').add({
        data: {
          _openid: openid,
          ...userData,
          createTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      })
    }
    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 获取用户信息
async function getUser(openid) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()
    return { success: true, data: result.data[0] || null }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 保存灵兽数据
async function saveBeasts(openid, beasts) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          beasts: beasts,
          updateTime: db.serverDate()
        }
      })
    }
    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 获取灵兽数据
async function getBeasts(openid) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()
    
    if (result.data.length > 0) {
      return { success: true, data: result.data[0].beasts || [] }
    }
    return { success: true, data: [] }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 更新经验值
async function updateExp(openid, expData) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          exp: expData.exp,
          level: expData.level,
          updateTime: db.serverDate()
        }
      })
    }
    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}