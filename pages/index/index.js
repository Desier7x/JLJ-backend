const app = getApp()

Page({
  data: {
    userInfo: {},
    beasts: [],
    expPercent: 0
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: function () {
    const userInfo = app.globalData.userInfo || { nickname: '驯兽师', level: 1, exp: 0 }
    const beasts = app.globalData.beasts || []
    
    const expNeeded = userInfo.level * 100
    const expPercent = (userInfo.exp / expNeeded) * 100

    this.setData({
      userInfo,
      beasts,
      expPercent
    })
  },

  selectBeast: function (e) {
    const index = e.currentTarget.dataset.index
    app.selectBeast(index)
    wx.navigateTo({
      url: '/pages/beast/beast'
    })
  },

  goToCapture: function () {
    wx.navigateTo({
      url: '/pages/capture/capture'
    })
  },

  goToBattle: function () {
    if (app.globalData.beasts.length === 0) {
      wx.showToast({
        title: '请先抓捕灵兽',
        icon: 'none'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/battle/battle'
    })
  },

  goToBeast: function () {
    wx.navigateTo({
      url: '/pages/beast/beast'
    })
  },

  goToProfile: function () {
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  }
})