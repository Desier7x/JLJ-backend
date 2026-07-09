// 云数据库操作模块
let app = null

// 配置：是否启用云函数调用（云函数部署后改为true）
const CONFIG = {
  enableCloud: false  // 设为false可禁用云端调用，避免超时错误
}

// 延迟获取app实例
function getAppInstance() {
  if (!app) {
    try {
      app = getApp()
    } catch (e) {
      console.log('getApp() not available yet')
      return null
    }
  }
  return app
}

let cloudDB = {
  // 初始化云开发
  initCloud: function() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return false
    }
    
    if (!CONFIG.enableCloud) {
      console.log('云函数调用已禁用（CONFIG.enableCloud=false）')
      return false
    }
    
    try {
      wx.cloud.init({
        env: 'cloud1-d6g7fea0n05ee597b', // 替换为你的云环境ID
        traceUser: true,
      })
      return true
    } catch (e) {
      console.error('云开发初始化失败', e)
      return false
    }
  },

  // 获取openid（纯本地实现，不依赖云函数或网络请求）
  getOpenId: function() {
    return new Promise((resolve, reject) => {
      // 先尝试从本地存储获取
      const localOpenid = wx.getStorageSync('openid')
      if (localOpenid) {
        resolve(localOpenid)
        return
      }

      // 直接生成一个唯一标识作为本地用户ID（不使用wx.login避免超时）
      const tempOpenid = 'local_user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      wx.setStorageSync('openid', tempOpenid)
      resolve(tempOpenid)
    })
  },

  // 保存用户信息（优先本地存储）
  saveUser: async function(userInfo) {
    try {
      const openid = await this.getOpenId()
      
      // 获取当前灵兽数据
      const currentApp = getAppInstance()
      const currentBeasts = currentApp && currentApp.globalData ? currentApp.globalData.beasts : []
      
      // 首先保存到本地
      wx.setStorageSync('beastData', {
        beasts: currentBeasts,
        userInfo: userInfo
      })

      // 更新全局数据
      if (currentApp && currentApp.globalData) {
        currentApp.globalData.userInfo = userInfo
      }

      // 尝试云端保存（可选）
      if (CONFIG.enableCloud) {
        await this.tryCloudSaveUser(openid, userInfo)
      }

      return { success: true }
    } catch (e) {
      console.error('保存用户信息失败', e)
      // 降级到本地存储
      const currentApp = getAppInstance()
      const currentBeasts = currentApp && currentApp.globalData ? currentApp.globalData.beasts : []
      
      wx.setStorageSync('beastData', {
        beasts: currentBeasts,
        userInfo: userInfo
      })
      
      if (currentApp && currentApp.globalData) {
        currentApp.globalData.userInfo = userInfo
      }
      return { success: true, local: true }
    }
  },

  // 尝试云端保存用户
  tryCloudSaveUser: async function(openid, userInfo) {
    try {
      await wx.cloud.callFunction({
        name: 'login',
        data: {
          action: 'saveUser',
          openid: openid,
          data: userInfo
        }
      })
      console.log('云保存用户成功')
    } catch (cloudErr) {
      console.error('云保存用户失败', cloudErr)
    }
  },

  // 从本地存储获取用户信息
  getUser: async function() {
    try {
      // 如果启用云函数，先尝试云端获取
      if (CONFIG.enableCloud) {
        const openid = await this.getOpenId()
        const cloudResult = await this.tryCloudGetUser(openid)
        if (cloudResult) {
          return cloudResult
        }
      }

      // 降级到本地存储
      const localData = wx.getStorageSync('beastData')
      if (localData && localData.userInfo) {
        return localData.userInfo
      }
      return null
    } catch (e) {
      console.error('获取用户信息失败', e)
      const localData = wx.getStorageSync('beastData')
      return localData ? localData.userInfo : null
    }
  },

  // 尝试云端获取用户
  tryCloudGetUser: async function(openid) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'login',
        data: {
          action: 'getUser',
          openid: openid
        }
      })
      
      if (res.result && res.result.success && res.result.data) {
        return res.result.data
      }
    } catch (cloudErr) {
      console.error('云获取用户失败', cloudErr)
    }
    return null
  },

  // 保存灵兽列表（优先本地存储）
  saveBeasts: async function(beasts) {
    try {
      const openid = await this.getOpenId()
      
      // 首先保存到本地
      const localData = wx.getStorageSync('beastData') || {}
      wx.setStorageSync('beastData', {
        ...localData,
        beasts: beasts
      })

      // 更新全局数据
      const currentApp = getAppInstance()
      if (currentApp && currentApp.globalData) {
        currentApp.globalData.beasts = beasts
      }

      // 尝试云端保存（可选）
      if (CONFIG.enableCloud) {
        await this.tryCloudSaveBeasts(openid, beasts)
      }

      return { success: true }
    } catch (e) {
      console.error('保存灵兽列表失败', e)
      const localData = wx.getStorageSync('beastData') || {}
      wx.setStorageSync('beastData', {
        ...localData,
        beasts: beasts
      })
      
      const currentApp = getAppInstance()
      if (currentApp && currentApp.globalData) {
        currentApp.globalData.beasts = beasts
      }
      return { success: true, local: true }
    }
  },

  // 尝试云端保存灵兽
  tryCloudSaveBeasts: async function(openid, beasts) {
    try {
      await wx.cloud.callFunction({
        name: 'login',
        data: {
          action: 'saveBeasts',
          openid: openid,
          data: beasts
        }
      })
      console.log('云保存灵兽成功')
    } catch (cloudErr) {
      console.error('云保存灵兽失败', cloudErr)
    }
  },

  // 从本地存储获取灵兽列表
  getBeasts: async function() {
    try {
      // 如果启用云函数，先尝试云端获取
      if (CONFIG.enableCloud) {
        const openid = await this.getOpenId()
        const cloudResult = await this.tryCloudGetBeasts(openid)
        if (cloudResult) {
          return cloudResult
        }
      }

      // 降级到本地存储
      const localData = wx.getStorageSync('beastData')
      return localData ? localData.beasts || [] : []
    } catch (e) {
      console.error('获取灵兽列表失败', e)
      const localData = wx.getStorageSync('beastData')
      return localData ? localData.beasts || [] : []
    }
  },

  // 尝试云端获取灵兽
  tryCloudGetBeasts: async function(openid) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'login',
        data: {
          action: 'getBeasts',
          openid: openid
        }
      })
      
      if (res.result && res.result.success) {
        return res.result.data || []
      }
    } catch (cloudErr) {
      console.error('云获取灵兽失败', cloudErr)
    }
    return null
  },

  // 添加灵兽
  addBeast: async function(beast) {
    try {
      const currentApp = getAppInstance()
      const currentBeasts = currentApp && currentApp.globalData ? [...currentApp.globalData.beasts, beast] : [beast]
      return await this.saveBeasts(currentBeasts)
    } catch (e) {
      console.error('添加灵兽失败', e)
      return { success: false }
    }
  },

  // 更新经验值（优先本地存储）
  updateExp: async function(expData) {
    try {
      const openid = await this.getOpenId()
      
      // 更新本地
      const currentApp = getAppInstance()
      if (currentApp && currentApp.globalData && currentApp.globalData.userInfo) {
        currentApp.globalData.userInfo.exp = expData.exp
        currentApp.globalData.userInfo.level = expData.level
      }
      
      const localData = wx.getStorageSync('beastData') || {}
      const localUserInfo = localData.userInfo || {}
      
      wx.setStorageSync('beastData', {
        ...localData,
        userInfo: {
          ...localUserInfo,
          exp: expData.exp,
          level: expData.level
        }
      })

      // 尝试云端更新（可选）
      if (CONFIG.enableCloud) {
        await this.tryCloudUpdateExp(openid, expData)
      }

      return { success: true }
    } catch (e) {
      console.error('更新经验值失败', e)
      return { success: true, local: true }
    }
  },

  // 尝试云端更新经验值
  tryCloudUpdateExp: async function(openid, expData) {
    try {
      await wx.cloud.callFunction({
        name: 'login',
        data: {
          action: 'updateExp',
          openid: openid,
          data: expData
        }
      })
      console.log('云更新经验值成功')
    } catch (cloudErr) {
      console.error('云更新经验值失败', cloudErr)
    }
  },

  // 加载所有数据
  loadAllData: async function() {
    try {
      const userInfo = await this.getUser()
      const beasts = await this.getBeasts()
      
      const currentApp = getAppInstance()
      if (currentApp && currentApp.globalData) {
        currentApp.globalData.userInfo = userInfo
        currentApp.globalData.beasts = beasts
      }
      
      return { userInfo, beasts }
    } catch (e) {
      console.error('加载数据失败', e)
      return { userInfo: null, beasts: [] }
    }
  },

  // 启用云函数（部署后调用）
  enableCloudSync: function() {
    CONFIG.enableCloud = true
    console.log('云函数调用已启用')
  },

  // 获取当前云函数状态
  isCloudEnabled: function() {
    return CONFIG.enableCloud
  }
}

module.exports = cloudDB