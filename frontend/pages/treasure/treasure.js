const app = getApp()

// 食物列表
const foodItems = [
  { id: 1, name: '灵兽口粮', icon: '🍖', price: 10, description: '恢复灵兽20点生命值', effect: { type: 'heal', value: 20 } },
  { id: 2, name: '高级肉干', icon: '🥩', price: 25, description: '恢复灵兽50点生命值', effect: { type: 'heal', value: 50 } },
  { id: 3, name: '灵草精华', icon: '🌿', price: 50, description: '恢复灵兽100点生命值', effect: { type: 'heal', value: 100 } },
  { id: 4, name: '仙泉水', icon: '💧', price: 80, description: '恢复灵兽全部生命值', effect: { type: 'heal', value: 'full' } },
  { id: 5, name: '元气丹', icon: '🔴', price: 100, description: '恢复灵兽150点生命值', effect: { type: 'heal', value: 150 } },
  { id: 6, name: '大补丸', icon: '🟡', price: 150, description: '恢复灵兽200点生命值', effect: { type: 'heal', value: 200 } }
]

// 道具列表
const toolItems = [
  { id: 201, name: '捆仙索', icon: '🔗', price: 1, description: '可用于抓捕传说级灵兽，大幅提高抓捕传说灵兽的概率', effect: { type: 'kunxiansuo', value: 1 } }
]

// 属性丹列表
const pillItems = [
  { id: 101, name: '力量丹', icon: '💪', price: 5, description: '永久提升攻击+5', effect: { type: 'attack', value: 5 } },
  { id: 102, name: '防御丹', icon: '🛡️', price: 5, description: '永久提升防御+5', effect: { type: 'defense', value: 5 } },
  { id: 103, name: '生命丹', icon: '❤️', price: 8, description: '永久提升生命上限+20', effect: { type: 'hp', value: 20 } },
  { id: 104, name: '敏捷丹', icon: '⚡', price: 6, description: '永久提升速度+3', effect: { type: 'speed', value: 3 } },
  { id: 105, name: '超级力量丹', icon: '🌟', price: 15, description: '永久提升攻击+15', effect: { type: 'attack', value: 15 } },
  { id: 106, name: '超级防御丹', icon: '🛡️', price: 15, description: '永久提升防御+15', effect: { type: 'defense', value: 15 } }
]

Page({
  data: {
    userInfo: {},
    activeTab: 'food',
    foodItems: foodItems,
    pillItems: pillItems,
    toolItems: toolItems
  },

  onLoad: function () {
    this.loadUserData()
  },

  onShow: function () {
    this.loadUserData()
  },

  loadUserData: function () {
    const userInfo = app.globalData.userInfo || { nickname: '驯兽师', level: 1, exp: 0, silver: 0, pearls: 0 }
    this.setData({ userInfo })
  },

  switchTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
  },

  buyItem: function (e) {
    const item = e.currentTarget.dataset.item
    const userInfo = this.data.userInfo
    const beasts = app.globalData.beasts

    if (beasts.length === 0) {
      wx.showToast({
        title: '请先抓捕灵兽',
        icon: 'none'
      })
      return
    }

    // 判断使用银票还是灵珠
    const isTool = this.data.activeTab === 'tools'
    const isPearls = this.data.activeTab === 'pills'
    const currency = isPearls ? 'pearls' : 'silver'
    const currentAmount = userInfo[currency] || 0

    if (currentAmount < item.price) {
      wx.showToast({
        title: isPearls ? '灵珠不足' : '银票不足',
        icon: 'none'
      })
      return
    }

    // 扣除货币
    userInfo[currency] -= item.price
    app.globalData.userInfo = userInfo
    app.saveUserData()
    this.setData({ userInfo })

    // 应用效果
    if (item.effect.type === 'heal') {
      this.healBeasts(item.effect.value)
    } else if (item.effect.type === 'kunxiansuo') {
      this.addKunXianSuo(item.effect.value)
    } else {
      this.enhanceBeasts(item.effect)
    }

    wx.showToast({
      title: `购买成功！${item.name}`,
      icon: 'success'
    })
  },

  addKunXianSuo: function (amount) {
    const userInfo = app.globalData.userInfo || {}
    userInfo.kunxianSuo = (userInfo.kunxianSuo || 0) + amount
    app.globalData.userInfo = userInfo
    app.saveUserData()
    this.setData({ userInfo })
  },

  healBeasts: function (healValue) {
    const beasts = app.globalData.beasts
    beasts.forEach(beast => {
      if (healValue === 'full') {
        beast.currentHp = beast.maxHp
      } else {
        beast.currentHp = Math.min(beast.maxHp, beast.currentHp + healValue)
      }
    })
    app.saveBeastsData()
  },

  enhanceBeasts: function (effect) {
    const beasts = app.globalData.beasts
    beasts.forEach(beast => {
      if (effect.type === 'attack') {
        beast.stats.attack += effect.value
      } else if (effect.type === 'defense') {
        beast.stats.defense += effect.value
      } else if (effect.type === 'hp') {
        beast.maxHp += effect.value
        beast.currentHp += effect.value
      } else if (effect.type === 'speed') {
        beast.stats.speed += effect.value
      }
    })
    app.saveBeastsData()
  }
})