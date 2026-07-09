const app = getApp()
import { beastTypes, qualityTypes, evolutionStates, beastTalents } from '../../data/beasts.js'

// 武器列表
const weapons = [
  { id: 1, name: '长剑', icon: '⚔️', damage: 15, type: 'slash' },
  { id: 2, name: '巨锤', icon: '🔨', damage: 25, type: 'crush' },
  { id: 3, name: '法杖', icon: '🪄', damage: 20, type: 'magic' },
  { id: 4, name: '弓箭', icon: '🏹', damage: 18, type: 'pierce' },
  { id: 5, name: '匕首', icon: '🗡️', damage: 12, type: 'quick' }
]

Page({
  data: {
    selectedBeast: null,
    allBeasts: [],
    collectedCount: 0,
    totalCount: beastTypes.length,
    weapons: weapons,
    currentWeapon: weapons[0],
    hasImage: false,
    showWeaponAnim: false,
    talents: [],
    qualityInfo: null,
    evolutionState: null
  },

  onLoad: function () {
    const currentBeast = app.globalData.currentBeast
    
    if (currentBeast) {
      // 获取灵兽装备的武器，如果没有则使用默认武器
      const beastWeapon = currentBeast.equippedWeapon || weapons[0]
      
      // 根据资质决定天赋数量：普通1个，精英2个，传说4个
      const allTalents = beastTalents[currentBeast.id] || []
      const quality = currentBeast.quality || 'normal'
      let talentCount = 1 // 默认普通资质1个天赋
      if (quality === 'elite') {
        talentCount = 2 // 精英资质2个天赋
      } else if (quality === 'legendary') {
        talentCount = 4 // 传说资质4个天赋
      }
      
      const talents = allTalents.map((talent, index) => ({
        ...talent,
        unlocked: index < talentCount
      }))
      
      // 获取资质信息
      const qualityInfo = qualityTypes[quality] || qualityTypes.normal
      
      // 获取进化状态
      const evolutionState = this.getEvolutionState(currentBeast.level)
      
      this.setData({
        selectedBeast: currentBeast,
        currentWeapon: beastWeapon,
        talents: talents,
        qualityInfo: qualityInfo,
        evolutionState: evolutionState
      })
      
      // 检查是否有自定义图片
      if (currentBeast.imageUrl) {
        this.preloadImage(currentBeast.imageUrl)
      }
    } else {
      this.loadCollection()
    }
  },

  getEvolutionState: function (level) {
    if (level >= 31) {
      return evolutionStates.awakened
    } else if (level >= 11) {
      return evolutionStates.mature
    } else {
      return evolutionStates.baby
    }
  },

  isTalentUnlocked: function (talent, level) {
    return level >= talent.unlockLevel
  },

  preloadImage: function (url) {
    if (!url) return
    
    this.setData({ hasImage: false })
    
    const image = wx.createImage()
    image.src = url
    image.onload = () => {
      this.setData({ hasImage: true })
    }
    image.onerror = () => {
      this.setData({ hasImage: false })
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

  equipWeapon: function (e) {
    const weapon = e.currentTarget.dataset.weapon
    
    // 触发装备动画
    this.setData({
      showWeaponAnim: true
    })

    setTimeout(() => {
      this.setData({
        currentWeapon: weapon,
        showWeaponAnim: false
      })
    }, 500)

    // 更新灵兽装备的武器
    const beasts = app.globalData.beasts
    const beastIndex = beasts.findIndex(b => b.uid === this.data.selectedBeast.uid)
    if (beastIndex !== -1) {
      beasts[beastIndex].equippedWeapon = weapon
      app.globalData.currentBeast = beasts[beastIndex]
      app.saveBeastsData()
    }

    wx.showToast({
      title: `装备 ${weapon.name}`,
      icon: 'success'
    })
  },

  releaseBeast: function () {
    wx.showModal({
      title: '确认放生',
      content: `确定要放生 ${this.data.selectedBeast.name} 吗？放生后将无法恢复。`,
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          const beasts = app.globalData.beasts
          const beastIndex = beasts.findIndex(b => b.uid === this.data.selectedBeast.uid)
          
          if (beastIndex !== -1) {
            const releasedBeast = beasts.splice(beastIndex, 1)[0]
            app.saveBeastsData()
            
            wx.showToast({
              title: `${releasedBeast.name} 已放生`,
              icon: 'none'
            })

            setTimeout(() => {
              wx.switchTab({
                url: '/pages/index/index'
              })
            }, 1500)
          }
        }
      }
    })
  },

  goBack: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})