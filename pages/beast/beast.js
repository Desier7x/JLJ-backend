const app = getApp()
import { beastTypes, skillEffects } from '../../data/beasts.js'

Page({
  data: {
    selectedBeast: null,
    allBeasts: [],
    collectedCount: 0,
    totalCount: beastTypes.length
  },

  onLoad: function () {
    const currentBeast = app.globalData.currentBeast
    
    if (currentBeast) {
      this.setData({
        selectedBeast: currentBeast
      })
    } else {
      this.loadCollection()
    }
  },

  loadCollection: function () {
    const userBeasts = app.globalData.beasts || []
    const collectedIds = new Set(userBeasts.map(b => b.id))
    
    const allBeasts = beastTypes.map(beast => ({
      ...beast,
      collected: collectedIds.has(beast.id)
    }))

    const collectedCount = allBeasts.filter(b => b.collected).length

    this.setData({
      allBeasts,
      collectedCount
    })
  },

  getRarityText: function (rarity) {
    switch (rarity) {
      case 'common':
        return '普通'
      case 'rare':
        return '稀有'
      case 'legendary':
        return '传说'
      default:
        return '未知'
    }
  },

  getRarityBg: function (rarity) {
    switch (rarity) {
      case 'common':
        return 'linear-gradient(135deg, #95a5a6, #bdc3c7)'
      case 'rare':
        return 'linear-gradient(135deg, #3498db, #2980b9)'
      case 'legendary':
        return 'linear-gradient(135deg, #f1c40f, #e67e22)'
      default:
        return 'linear-gradient(135deg, #95a5a6, #bdc3c7)'
    }
  },

  getSkillDesc: function (skillName) {
    return skillEffects[skillName]?.description || '未知技能'
  },

  goBack: function () {
    wx.navigateBack()
  }
})