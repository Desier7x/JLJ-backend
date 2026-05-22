App({
  globalData: {
    userInfo: null,
    beasts: [],
    currentBeast: null,
    jingShanIslandArea: {
      latitude: 29.3375,
      longitude: 113.0825,
      radius: 1000
    }
  },

  onLaunch: function () {
    this.loadUserData()
  },

  loadUserData: function() {
    try {
      const data = wx.getStorageSync('beastData')
      if (data) {
        this.globalData.beasts = data.beasts || []
        this.globalData.userInfo = data.userInfo || { nickname: '驯兽师', level: 1, exp: 0 }
      }
    } catch (e) {
      console.error('加载数据失败', e)
    }
  },

  saveUserData: function() {
    try {
      wx.setStorageSync('beastData', {
        beasts: this.globalData.beasts,
        userInfo: this.globalData.userInfo
      })
    } catch (e) {
      console.error('保存数据失败', e)
    }
  },

  addBeast: function(beast) {
    this.globalData.beasts.push(beast)
    this.saveUserData()
  },

  selectBeast: function(index) {
    this.globalData.currentBeast = this.globalData.beasts[index]
  },

  updateExp: function(exp) {
    this.globalData.userInfo.exp += exp
    const expNeeded = this.globalData.userInfo.level * 100
    if (this.globalData.userInfo.exp >= expNeeded) {
      this.globalData.userInfo.level++
      this.globalData.userInfo.exp -= expNeeded
    }
    this.saveUserData()
  }
})