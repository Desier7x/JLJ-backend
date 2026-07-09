const app = getApp()

const plantTypes = {
  lingcao: { emoji: '🌿', name: '灵草', description: '普通灵草，生长周期短' },
  lingzhi: { emoji: '🍄', name: '灵芝', description: '珍贵药材，灵气浓郁' },
  xianhua: { emoji: '🌸', name: '仙花', description: '仙界奇花，稀有珍贵' }
}

const plantRewards = {
  seed: 30,
  growing: 50,
  mature: 100,
  withered: 'seed'
}

const MEDITATION_DURATION = 60000 // 修炼时长60秒
const MEDITATION_EXP_REWARD = 20 // 每次修炼获得20经验

Page({
  data: {
    plots: [],
    seeds: [],
    userInfo: {},
    showSeedModal: false,
    selectedPlotIndex: -1,
    availableSeeds: [],
    showMeditationModal: false,
    meditatingBeast: null,
    meditationProgress: 0,
    myBeasts: []
  },
  
  meditationTimer: null,

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: function () {
    const userInfo = app.globalData.userInfo || { essence: 0 }
    let plots = this.loadPlots()
    let seeds = this.loadSeeds()

    // 确保有4个种植槽
    if (!plots || plots.length !== 4) {
      plots = [
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 }
      ]
      this.savePlots()
    }

    // 确保用户有初始种子
    if (!seeds || seeds.length === 0) {
      seeds = [
        { type: 'lingcao', count: 5 },
        { type: 'lingzhi', count: 2 }
      ]
      this.saveSeeds()
    }

    // 加载修炼数据
    this.loadMeditationData()

    this.setData({
      userInfo,
      plots,
      seeds
    })
  },

  loadPlots: function () {
    const saved = wx.getStorageSync('garden_plots')
    if (saved) {
      return JSON.parse(saved)
    }
    // 默认4个种植槽
    return [
      { plant: null, status: 'empty', plantedTime: 0 },
      { plant: null, status: 'empty', plantedTime: 0 },
      { plant: null, status: 'empty', plantedTime: 0 },
      { plant: null, status: 'empty', plantedTime: 0 }
    ]
  },

  loadSeeds: function () {
    const saved = wx.getStorageSync('garden_seeds')
    if (saved) {
      return JSON.parse(saved)
    }
    // 默认给一些种子
    return [
      { type: 'lingcao', count: 5 },
      { type: 'lingzhi', count: 2 }
    ]
  },

  savePlots: function () {
    wx.setStorageSync('garden_plots', JSON.stringify(this.data.plots))
  },

  saveSeeds: function () {
    wx.setStorageSync('garden_seeds', JSON.stringify(this.data.seeds))
  },

  updateEssence: function (amount) {
    const userInfo = app.globalData.userInfo
    if (!userInfo) {
      app.globalData.userInfo = { essence: amount }
    } else {
      userInfo.essence = (userInfo.essence || 0) + amount
    }
    app.saveUserData()
    this.setData({ userInfo: app.globalData.userInfo })
  },

  interactPlot: function (e) {
    const index = e.currentTarget.dataset.index
    const plot = this.data.plots[index]

    if (plot.status === 'empty') {
      this.setData({
        selectedPlotIndex: index,
        showSeedModal: true,
        availableSeeds: this.data.seeds.filter(s => s.count > 0)
      })
    }
  },

  closeSeedModal: function () {
    this.setData({ 
      showSeedModal: false,
      selectedPlotIndex: -1
    })
  },

  resetGarden: function () {
    // 重置所有数据（用于调试）
    wx.removeStorageSync('garden_plots')
    wx.removeStorageSync('garden_seeds')
    
    // 重新加载
    this.loadData()
    wx.showToast({ title: '数据已重置', icon: 'success' })
  },

  showDebugInfo: function () {
    // 显示调试信息
    console.log('当前 plots 数据:', this.data.plots)
    console.log('当前 seeds 数据:', this.data.seeds)
    console.log('当前 selectedPlotIndex:', this.data.selectedPlotIndex)
    
    const plotsInfo = this.data.plots.map((p, i) => 
      `${i}: ${p.plant ? p.plant.type : '空'} - ${p.status}`
    ).join('\n')
    
    wx.showModal({
      title: '调试信息',
      content: `种植槽状态:\n${plotsInfo}\n\n种子: ${JSON.stringify(this.data.seeds)}`,
      showCancel: false
    })
  },

  stopPropagation: function () {},

  plantSeed: function (e) {
    const type = e.currentTarget.dataset.type
    const plotIndex = this.data.selectedPlotIndex

    if (plotIndex === -1) {
      wx.showToast({ title: '请选择种植槽', icon: 'none' })
      return
    }

    // 消耗种子
    const seeds = [...this.data.seeds]
    const seedIndex = seeds.findIndex(s => s.type === type)
    if (seedIndex === -1 || seeds[seedIndex].count <= 0) {
      wx.showToast({ title: '种子不足', icon: 'none' })
      return
    }

    seeds[seedIndex].count--
    if (seeds[seedIndex].count === 0) {
      seeds.splice(seedIndex, 1)
    }

    // 种植
    const plots = [...this.data.plots]
    plots[plotIndex] = {
      plant: { type: type },
      status: 'seed',
      plantedTime: Date.now()
    }

    // 关闭弹窗
    this.closeSeedModal()

    // 验证数据
    console.log('种植后数据:', {
      plotIndex: plotIndex,
      plant: plots[plotIndex].plant,
      status: plots[plotIndex].status,
      hasPlant: !!plots[plotIndex].plant
    })

    // 使用setTimeout确保DOM更新
    setTimeout(() => {
      // 强制更新UI
      this.setData({
        plots: plots,
        seeds: seeds
      })
      
      // 然后保存
      this.savePlots()
      this.saveSeeds()

      // 延迟显示提示，确保UI已更新
      setTimeout(() => {
        wx.showToast({ title: '🌱 种植成功', icon: 'success' })
      }, 100)
    }, 50)
  },

  harvestPlant: function (e) {
    const index = e.currentTarget.dataset.index
    const plot = this.data.plots[index]

    if (!plot.plant) return

    const reward = plantRewards[plot.status]

    if (plot.status === 'withered') {
      // 获取种子
      const seeds = [...this.data.seeds]
      const existingSeed = seeds.find(s => s.type === plot.plant.type)
      if (existingSeed) {
        existingSeed.count++
      } else {
        seeds.push({ type: plot.plant.type, count: 1 })
      }
      this.setData({ seeds })
      this.saveSeeds()
      wx.showToast({ title: '获得种子', icon: 'success' })
    } else {
      // 获取灵气
      this.updateEssence(reward)
      wx.showToast({ title: `获得 ${reward} 灵气`, icon: 'success' })
    }

    // 清空种植槽
    const plots = [...this.data.plots]
    plots[index] = { plant: null, status: 'empty', plantedTime: 0 }
    this.setData({ plots })
    this.savePlots()
  },

  refreshPlots: function () {
    const now = Date.now()
    const dayMs = 24 * 60 * 60 * 1000
    let changed = false

    const plots = this.data.plots.map(plot => {
      if (!plot.plant || plot.status === 'empty') return plot

      const elapsedDays = Math.floor((now - plot.plantedTime) / dayMs)

      let newStatus = plot.status
      if (elapsedDays >= 3) {
        newStatus = 'withered'
      } else if (elapsedDays >= 2) {
        newStatus = 'mature'
      } else if (elapsedDays >= 1) {
        newStatus = 'growing'
      } else {
        newStatus = 'seed'
      }

      if (newStatus !== plot.status) {
        changed = true
      }

      return { ...plot, status: newStatus }
    })

    if (changed) {
      this.setData({ plots })
      this.savePlots()
      wx.showToast({ title: '状态已更新', icon: 'success' })
    } else {
      wx.showToast({ title: '暂无变化', icon: 'none' })
    }
  },

  openShop: function () {
    wx.showModal({
      title: '商店',
      content: '灵草种子：10银票\n灵芝种子：30银票\n仙花种子：50银票',
      confirmText: '购买灵草',
      confirmColor: '#4ade80',
      cancelText: '关闭',
      success: (res) => {
        if (res.confirm) {
          this.buySeed('lingcao', 10)
        }
      }
    })
  },

  buySeed: function (type, cost) {
    const userInfo = app.globalData.userInfo
    if (!userInfo || (userInfo.silver || 0) < cost) {
      wx.showToast({ title: '银票不足', icon: 'none' })
      return
    }

    userInfo.silver -= cost
    app.saveUserData()

    const seeds = [...this.data.seeds]
    const existingSeed = seeds.find(s => s.type === type)
    if (existingSeed) {
      existingSeed.count++
    } else {
      seeds.push({ type, count: 1 })
    }

    this.setData({ seeds, userInfo })
    this.saveSeeds()
    wx.showToast({ title: '购买成功', icon: 'success' })
  },

  getPlantEmoji: function (type) {
    return plantTypes[type]?.emoji || '🌱'
  },

  getPlantName: function (type) {
    return plantTypes[type]?.name || '未知植物'
  },

  getPlantDesc: function (type) {
    return plantTypes[type]?.description || ''
  },

  getStatusText: function (status) {
    const statusMap = {
      empty: '空地',
      seed: '种子期',
      growing: '生长期',
      mature: '成熟期',
      withered: '枯萎期'
    }
    return statusMap[status] || status
  },

  getProgress: function (status) {
    const progressMap = {
      empty: 0,
      seed: 25,
      growing: 50,
      mature: 100,
      withered: 100
    }
    return progressMap[status] || 0
  },

  loadMeditationData: function () {
    const saved = wx.getStorageSync('meditation_data')
    if (saved) {
      const data = JSON.parse(saved)
      const now = Date.now()
      
      if (data.beast && data.startTime) {
        const elapsed = now - data.startTime
        const progress = Math.min(100, (elapsed / MEDITATION_DURATION) * 100)
        
        if (elapsed >= MEDITATION_DURATION) {
          // 修炼完成，自动发放奖励
          this.completeMeditation(data.beast)
        } else {
          // 继续修炼
          this.setData({
            meditatingBeast: data.beast,
            meditationProgress: progress
          })
          this.startMeditationTimer(elapsed)
        }
      }
    }
  },

  saveMeditationData: function (beast) {
    const data = {
      beast: beast,
      startTime: Date.now()
    }
    wx.setStorageSync('meditation_data', JSON.stringify(data))
  },

  clearMeditationData: function () {
    wx.removeStorageSync('meditation_data')
  },

  openMeditation: function () {
    const beasts = app.globalData.beasts || []
    this.setData({
      myBeasts: beasts,
      showMeditationModal: true
    })
  },

  closeMeditationModal: function () {
    this.setData({ showMeditationModal: false })
  },

  startMeditation: function (e) {
    const uid = e.currentTarget.dataset.uid
    const beast = app.globalData.beasts.find(b => b.uid === uid)
    
    if (!beast) {
      wx.showToast({ title: '灵兽不存在', icon: 'none' })
      return
    }

    if (this.data.meditatingBeast) {
      wx.showToast({ title: '已有灵兽在修炼中', icon: 'none' })
      return
    }

    this.setData({
      meditatingBeast: beast,
      meditationProgress: 0,
      showMeditationModal: false
    })
    
    this.saveMeditationData(beast)
    this.startMeditationTimer(0)
    
    wx.showToast({ title: `${beast.name} 开始修炼`, icon: 'success' })
  },

  startMeditationTimer: function (elapsed) {
    if (this.meditationTimer) {
      clearInterval(this.meditationTimer)
    }
    
    const startTime = Date.now() - elapsed
    
    this.meditationTimer = setInterval(() => {
      const now = Date.now()
      const elapsedMs = now - startTime
      const progress = Math.min(100, (elapsedMs / MEDITATION_DURATION) * 100)
      
      this.setData({ meditationProgress: progress })
      
      if (elapsedMs >= MEDITATION_DURATION) {
        this.completeMeditation(this.data.meditatingBeast)
      }
    }, 1000)
  },

  completeMeditation: function (beast) {
    if (this.meditationTimer) {
      clearInterval(this.meditationTimer)
      this.meditationTimer = null
    }

    this.clearMeditationData()
    
    // 发放经验奖励
    const beastIndex = app.globalData.beasts.findIndex(b => b.uid === beast.uid)
    if (beastIndex !== -1) {
      app.globalData.beasts[beastIndex].exp += MEDITATION_EXP_REWARD
      
      // 检查是否升级
      const beastData = app.globalData.beasts[beastIndex]
      const expNeeded = beastData.level * 50
      if (beastData.exp >= expNeeded) {
        beastData.level++
        beastData.exp -= expNeeded
        beastData.maxHp += 10
        beastData.stats.attack += 3
        beastData.stats.defense += 2
        
        wx.showToast({ 
          title: `${beast.name} 升级到 ${beastData.level} 级！`, 
          icon: 'success' 
        })
      } else {
        wx.showToast({ 
          title: `${beast.name} 获得 ${MEDITATION_EXP_REWARD} 经验`, 
          icon: 'success' 
        })
      }
      
      app.saveBeastsData()
    }

    this.setData({
      meditatingBeast: null,
      meditationProgress: 0
    })
  },

  cancelMeditation: function () {
    if (this.meditationTimer) {
      clearInterval(this.meditationTimer)
      this.meditationTimer = null
    }
    
    this.clearMeditationData()
    
    wx.showToast({ 
      title: `${this.data.meditatingBeast.name} 停止修炼`, 
      icon: 'none' 
    })
    
    this.setData({
      meditatingBeast: null,
      meditationProgress: 0,
      showMeditationModal: false
    })
  }
})