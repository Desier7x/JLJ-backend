// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const { action, openid, beast } = event

  switch (action) {
    case 'addBeast':
      return await addBeast(openid, beast)
    case 'updateBeast':
      return await updateBeast(openid, beast)
    case 'deleteBeast':
      return await deleteBeast(openid, beastId)
    default:
      return { success: false, error: 'Unknown action' }
  }
}

// 添加灵兽
async function addBeast(openid, beastData) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      const beasts = result.data[0].beasts || []
      beasts.push(beastData)
      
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

// 更新灵兽
async function updateBeast(openid, beastData) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      const beasts = result.data[0].beasts || []
      const index = beasts.findIndex(b => b.uid === beastData.uid)
      
      if (index !== -1) {
        beasts[index] = { ...beasts[index], ...beastData }
        
        await db.collection('users').doc(result.data[0]._id).update({
          data: {
            beasts: beasts,
            updateTime: db.serverDate()
          }
        })
      }
    }
    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 删除灵兽
async function deleteBeast(openid, beastId) {
  try {
    const result = await db.collection('users').where({
      _openid: openid
    }).get()

    if (result.data.length > 0) {
      const beasts = result.data[0].beasts || []
      const filteredBeasts = beasts.filter(b => b.uid !== beastId)
      
      await db.collection('users').doc(result.data[0]._id).update({
        data: {
          beasts: filteredBeasts,
          updateTime: db.serverDate()
        }
      })
    }
    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}