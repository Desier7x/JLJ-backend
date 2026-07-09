const cloudDB = require('utils/cloudDB.js')

App({
  globalData: {
    userInfo: null,
    beasts: [],
    currentBeast: null,
    openid: null,
    jingShanIslandArea: {
      latitude: 29.3375,
      longitude: 113.0825,
      radius: 1000
    }
  },

  onLaunch: function () {
    // 初始化云开发
    cloudDB.initCloud()
    
    // 异步加载用户数据
    this.loadUserDataAsync()
    
    // 获取openid
    this.getOpenId()
  },

  onShow: function () {
    // 每次进入应用刷新数据
    this.loadUserDataAsync()
  },

  // 异步加载数据
  loadUserDataAsync: async function() {
    try {
      const { userInfo, beasts } = await cloudDB.loadAllData()
      this.globalData.userInfo = userInfo
      this.globalData.beasts = beasts || []
    } catch (e) {
      console.error('加载数据失败', e)
      // 使用本地存储作为降级方案
      const localData = wx.getStorageSync('beastData')
      if (localData) {
        this.globalData.userInfo = localData.userInfo
        this.globalData.beasts = localData.beasts || []
      }
    }
  },

  // 同步加载数据（兼容原有逻辑）
  loadUserData: function() {
    const localData = wx.getStorageSync('beastData')
    if (localData) {
      this.globalData.beasts = localData.beasts || []
      this.globalData.userInfo = localData.userInfo || null
    }
    
    // 初始化默认值
    this.initDefaultValues()
  },

  // 初始化默认值
  initDefaultValues: function() {
    if (!this.globalData.userInfo) {
      this.globalData.userInfo = {
        nickname: '驯兽师',
        level: 1,
        exp: 0,
        avatar: '🐉',
        silver: 100,
        pearls: 10,
        essence: 0,
        kunxianSuo: 3
      }
    } else {
      // 确保所有字段都有值
      const defaults = {
        silver: 0,
        pearls: 0,
        essence: 0,
        kunxianSuo: 0
      }
      Object.keys(defaults).forEach(key => {
        if (this.globalData.userInfo[key] === undefined) {
          this.globalData.userInfo[key] = defaults[key]
        }
      })
    }
  },

  // 获取openid
  getOpenId: function() {
    cloudDB.getOpenId().then(openid => {
      this.globalData.openid = openid
    }).catch(err => {
      console.error('获取openid失败', err)
    })
  },

  // 保存用户数据到云数据库
  saveUserData: function(userInfo) {
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }
    cloudDB.saveUser(this.globalData.userInfo)
  },

  // 保存灵兽数据
  saveBeastsData: function(beasts) {
    if (beasts) {
      this.globalData.beasts = beasts
    }
    cloudDB.saveBeasts(this.globalData.beasts)
  },

  // 添加灵兽
  addBeast: function(beast) {
    this.globalData.beasts.push(beast)
    cloudDB.saveBeasts(this.globalData.beasts)
  },

  // 选择灵兽
  selectBeast: function(index) {
    this.globalData.currentBeast = this.globalData.beasts[index]
  },

  // 更新经验值
  updateExp: function(exp) {
    if (!this.globalData.userInfo) return
    
    this.globalData.userInfo.exp += exp
    const expNeeded = this.globalData.userInfo.level * 100
    
    if (this.globalData.userInfo.exp >= expNeeded) {
      this.globalData.userInfo.level++
      this.globalData.userInfo.exp -= expNeeded
    }
    
    // 同时更新云端
    cloudDB.updateExp({
      exp: this.globalData.userInfo.exp,
      level: this.globalData.userInfo.level
    })
    
    // 保存到本地
    this.saveUserData()
  }
})