const app = getApp()

const cloudDB = require('../../utils/cloudDB.js')
const { beastTypes } = require('../../data/beasts.js')

Page({
  data: {
    userInfo: {},
    expNeeded: 100,
    expPercent: 0,
    beastCount: 0,
    battleCount: 0,
    winCount: 0,
    winRate: 0,
    achievements: [
      {
        id: 1,
        name: '初出茅庐',
        description: '抓捕第一只灵兽',
        icon: '🌟',
        unlocked: false
      },
      {
        id: 2,
        name: '灵兽大师',
        description: '收集5种不同灵兽',
        icon: '🏅',
        unlocked: false
      },
      {
        id: 3,
        name: '常胜将军',
        description: '连续胜利10场',
        icon: '👑',
        unlocked: false
      },
      {
        id: 4,
        name: '传说猎人',
        description: '捕获传说级灵兽',
        icon: '🐉',
        unlocked: false
      }
    ],
    showBeastAlbum: false,
    beastAlbum: []
  },

  onLoad: function () {
    this.loadUserData()
    this.loadAchievements()
  },

  hasBeast: function (beastId) {
    const myBeasts = app.globalData.beasts || []
    return myBeasts.some(b => b.id === beastId)
  },

  get collectedBeastCount() {
    const myBeasts = app.globalData.beasts || []
    return new Set(myBeasts.map(b => b.id)).size
  },

  stopPropagation: function () {
    // 阻止事件冒泡
  },

  onShow: function () {
    this.loadUserData()
    this.loadAchievements()
  },

  loadUserData: async function () {
    try {
      // 尝试从云端获取最新数据
      const { userInfo: cloudUserInfo, beasts: cloudBeasts } = await cloudDB.loadAllData()
      
      if (cloudUserInfo) {
        app.globalData.userInfo = cloudUserInfo
      }
      if (cloudBeasts) {
        app.globalData.beasts = cloudBeasts
      }
    } catch (e) {
      console.error('加载云端数据失败，使用本地数据', e)
    }

    const userInfo = app.globalData.userInfo || { nickname: '驯兽师', level: 1, exp: 0, avatar: '🐉' }
    const beasts = app.globalData.beasts || []
    
    const expNeeded = (userInfo.level || 1) * 100
    const expPercent = ((userInfo.exp || 0) / expNeeded) * 100

    const gameData = wx.getStorageSync('gameStats') || { battleCount: 0, winCount: 0 }

    this.setData({
      userInfo,
      expNeeded,
      expPercent,
      beastCount: beasts.length,
      battleCount: gameData.battleCount,
      winCount: gameData.winCount,
      winRate: gameData.battleCount > 0 ? Math.round((gameData.winCount / gameData.battleCount) * 100) : 0
    })
  },

  loadAchievements: function () {
    const beasts = app.globalData.beasts || []
    const achievements = this.data.achievements

    achievements[0].unlocked = beasts.length >= 1
    achievements[1].unlocked = new Set(beasts.map(b => b.id)).size >= 5
    achievements[3].unlocked = beasts.some(b => b.rarity === 'legendary')

    this.setData({ achievements })
  },

  clearData: async function () {
    wx.showModal({
      title: '确认清除',
      content: '清除后将丢失所有灵兽数据，确定继续吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '清除中...' })

          try {
            // 清除云端数据
            const openid = await cloudDB.getOpenId()
            
            // 更新云端数据为空
            await cloudDB.saveUser({
              nickname: '驯兽师',
              avatar: '🐉',
              level: 1,
              exp: 0
            })
            await cloudDB.saveBeasts([])
            
          } catch (e) {
            console.error('清除云端数据失败', e)
          }

          // 清除本地数据
          wx.removeStorageSync('beastData')
          wx.removeStorageSync('gameStats')
          
          // 重置全局数据
          app.globalData.beasts = []
          app.globalData.userInfo = { nickname: '驯兽师', level: 1, exp: 0, avatar: '🐉' }

          wx.hideLoading()
          
          this.loadUserData()
          this.loadAchievements()
          
          wx.showToast({
            title: '数据已清除',
            icon: 'success'
          })
        }
      }
    })
  },

  showAbout: function () {
    wx.showModal({
      title: '灵兽传说',
      content: '一款基于地理位置的灵兽养成对战游戏\n\n前往君山岛景区的各个景点，抓捕传说中的灵兽！\n\n版本：1.0.0\n\n数据存储：云端 + 本地双备份',
      showCancel: false
    })
  },

  openBeastAlbum: function () {
    const myBeasts = app.globalData.beasts || []
    const myBeastIds = new Set(myBeasts.map(b => b.id))
    
    const beastAlbum = beastTypes.map(beast => ({
      ...beast,
      owned: myBeastIds.has(beast.id)
    }))
    
    this.setData({
      beastAlbum,
      showBeastAlbum: true
    })
  },

  closeBeastAlbum: function () {
    this.setData({
      showBeastAlbum: false
    })
  }
})