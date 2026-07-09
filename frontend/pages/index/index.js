const app = getApp()

Page({
  data: {
    userInfo: {},
    beasts: [],
    displayedBeasts: [],
    extraBeasts: [],
    expPercent: 0
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: function () {
    const userInfo = app.globalData.userInfo || { nickname: '驯兽师', level: 1, exp: 0, avatar: '🐉', silver: 0, pearls: 0 }
    const beasts = app.globalData.beasts || []
    
    const expNeeded = (userInfo.level || 1) * 100
    const expPercent = ((userInfo.exp || 0) / expNeeded) * 100

    // 只显示前3个灵兽，其余显示缩略
    const displayedBeasts = beasts.slice(0, 3)
    const extraBeasts = beasts.slice(3).map((item, index) => ({
      ...item,
      originalIndex: index + 3
    }))

    this.setData({
      userInfo,
      beasts,
      displayedBeasts,
      extraBeasts,
      expPercent,
      expNeeded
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
    wx.switchTab({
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
    wx.switchTab({
      url: '/pages/battle/battle'
    })
  },

  goToTreasure: function () {
    wx.navigateTo({
      url: '/pages/treasure/treasure'
    })
  },

  goToProfile: function () {
    wx.switchTab({
      url: '/pages/profile/profile'
    })
  }
})