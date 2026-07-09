const app = getApp()
import { jingShanSpots, getRandomBeast, qualityTypes } from '../../data/beasts.js'

// 探索配置
const EXPLORE_DURATIONS = [
  { id: 1, name: '1小时', duration: 3600000, bonus: 1 },
  { id: 2, name: '2小时', duration: 7200000, bonus: 1.5 }
]

// 探索时长选项（用于WXML渲染）
const EXPLORE_DURATION_OPTIONS = [
  { id: 1, name: '1小时', bonus: '1.0x' },
  { id: 2, name: '2小时', bonus: '1.5x' }
]

Page({
  data: {
    currentLocation: '获取位置中...',
    isInArea: false,
    scanning: false,
    foundBeast: null,
    captureSuccess: false,
    capturedBeast: null,
    nearbySpots: [],
    kunxianCount: 0,
    useKunXianSuo: false,
    
    // 探索系统数据
    exploringBeasts: [],
    showExplorePanel: false,
    selectedBeast: null,
    selectedBeastUid: '',
    selectedDuration: EXPLORE_DURATIONS[0],
    selectedDurationId: 1,
    availableBeasts: [],
    exploreDurations: EXPLORE_DURATION_OPTIONS
  },

  onLoad: function () {
    // 暂时注销定位获取，使用模拟数据
    this.getMockLocation()
    // this.getLocation()
    
    // 加载捆仙索数量
    this.loadKunXianSuo()
  },

  onShow: function () {
    // 每次页面显示时更新捆仙索数量（确保从珍宝阁购买后能看到更新）
    this.loadKunXianSuo()
  },

  loadKunXianSuo: function () {
    const userInfo = app.globalData.userInfo || {}
    this.setData({
      kunxianCount: userInfo.kunxianSuo || 0
    })
  },

  // ========== 定位获取功能（已注销）==========
  /*
  getLocation: function () {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const { latitude, longitude } = res
        this.checkArea(latitude, longitude)
        this.calculateNearbySpots(latitude, longitude)
        this.setData({
          currentLocation: `纬度: ${latitude.toFixed(4)}, 经度: ${longitude.toFixed(4)}`
        })
      },
      fail: (err) => {
        console.error('获取位置失败', err)
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        })
        this.setData({
          currentLocation: '位置获取失败',
          isInArea: false
        })
      }
    })
  },
  */

  // ========== 模拟定位数据（测试用）==========
  getMockLocation: function () {
    // 模拟君山岛位置（二妃墓附近）
    const mockLatitude = 29.3368
    const mockLongitude = 113.0835
    
    // 标记为在景区内
    this.setData({
      currentLocation: `模拟位置: 君山岛 - 二妃墓`,
      isInArea: true
    })

    // 计算附近景点
    this.calculateNearbySpots(mockLatitude, mockLongitude)
    
    wx.showToast({
      title: '使用模拟位置',
      icon: 'none',
      duration: 1500
    })
  },

  checkArea: function (latitude, longitude) {
    const center = app.globalData.jingShanIslandArea
    const distance = this.calculateDistance(latitude, longitude, center.latitude, center.longitude)
    
    this.setData({
      isInArea: distance <= center.radius
    })
  },

  calculateDistance: function (lat1, lon1, lat2, lon2) {
    const R = 6371000
    const dLat = this.toRad(lat2 - lat1)
    const dLon = this.toRad(lon2 - lon1)
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  },

  toRad: function (deg) {
    return deg * (Math.PI / 180)
  },

  calculateNearbySpots: function (latitude, longitude) {
    const spots = jingShanSpots.map(spot => {
      const distance = Math.round(this.calculateDistance(latitude, longitude, spot.latitude, spot.longitude))
      return {
        ...spot,
        distance
      }
    }).sort((a, b) => a.distance - b.distance)

    this.setData({
      nearbySpots: spots.slice(0, 5)
    })
  },

  scanForBeast: function () {
    // 测试模式：跳过位置检查
    if (!this.data.isInArea) {
      wx.showToast({
        title: '请前往君山岛景区',
        icon: 'none'
      })
      return
    }

    if (this.data.scanning) return

    this.setData({ scanning: true })

    // 10秒扫描时间
    setTimeout(() => {
      const nearbySpots = this.data.nearbySpots
      // 测试模式：选择第一个景点（不管距离）
      const closeSpot = nearbySpots[0]
      
      if (closeSpot) {
        const beast = getRandomBeast(closeSpot.id, this.data.useKunXianSuo)
        if (beast) {
          this.setData({
            foundBeast: beast,
            scanning: false
          })
        } else {
          wx.showToast({
            title: '没有发现灵兽',
            icon: 'none'
          })
          this.setData({ scanning: false })
        }
      } else {
        wx.showToast({
          title: '请靠近景点',
          icon: 'none'
        })
        this.setData({ scanning: false })
      }
    }, 2000)
  },

  selectSpot: function (e) {
    const spotId = e.currentTarget.dataset.spotId
    // 测试模式：跳过距离检查
    // const spot = this.data.nearbySpots.find(s => s.id === spotId)
    
    // if (spot && spot.distance < 100) {
    this.setData({ scanning: true })
      
    // 10秒扫描时间
    setTimeout(() => {
      const beast = getRandomBeast(spotId, this.data.useKunXianSuo)
      if (beast) {
        this.setData({
          foundBeast: beast,
          scanning: false
        })
      } else {
        wx.showToast({
          title: '没有发现灵兽',
          icon: 'none'
        })
        this.setData({ scanning: false })
      }
    }, 2000)
    /*
    } else {
      wx.showToast({
        title: '请靠近景点',
        icon: 'none'
      })
    }
    */
  },

  toggleKunXianSuo: function () {
    if (this.data.kunxianCount <= 0) {
      wx.showModal({
        title: '提示',
        content: '捆仙索不足！\n\n💡 可在【珍宝阁】→【道具】中购买，1银票/个\n\n捆仙索作用：使用后100%抓捕到传说级灵兽',
        showCancel: false
      })
      return
    }
    
    const newValue = !this.data.useKunXianSuo
    this.setData({
      useKunXianSuo: newValue
    })
    
    if (newValue) {
      wx.showModal({
        title: '🔗 已启用捆仙索',
        content: '使用捆仙索后：\n• 传说灵兽出现概率：100%\n• 抓捕成功后将消耗1个捆仙索',
        showCancel: false
      })
    } else {
      wx.showToast({
        title: '已取消捆仙索',
        icon: 'none'
      })
    }
  },

  attemptCapture: function () {
    const beast = this.data.foundBeast
    let useKunXianSuo = this.data.useKunXianSuo
    
    // 如果使用捆仙索，消耗一个
    if (useKunXianSuo) {
      const userInfo = app.globalData.userInfo || {}
      userInfo.kunxianSuo = (userInfo.kunxianSuo || 0) - 1
      app.globalData.userInfo = userInfo
      app.saveUserData()
      this.setData({
        kunxianCount: userInfo.kunxianSuo,
        useKunXianSuo: false
      })
    }
    
    const captureRate = this.getCaptureRate(beast.rarity)
    const random = Math.random()

    if (random < captureRate) {
      app.addBeast(beast)
      this.setData({
        capturedBeast: beast,
        captureSuccess: true,
        foundBeast: null
      })
    } else {
      // 抓捕失败，给予安慰奖励（银票或灵珠）
      this.giveConsolationReward()
      this.closeModal()
    }
  },

  giveConsolationReward: function () {
    // 随机决定奖励类型：银票或灵珠
    const isSilver = Math.random() > 0.3 // 70%概率获得银票，30%概率获得灵珠
    
    // 根据灵兽稀有度决定奖励数量
    const beast = this.data.foundBeast
    let baseAmount = 5
    switch (beast.rarity) {
      case 'common':
        baseAmount = 5
        break
      case 'rare':
        baseAmount = 10
        break
      case 'legendary':
        baseAmount = 20
        break
    }
    
    // 随机波动 ±30%
    const amount = Math.floor(baseAmount * (0.7 + Math.random() * 0.6))
    
    // 更新用户货币
    const userInfo = app.globalData.userInfo || { silver: 0, pearls: 0 }
    if (isSilver) {
      userInfo.silver = (userInfo.silver || 0) + amount
      wx.showToast({
        title: `抓捕失败，获得 ${amount} 银票`,
        icon: 'none'
      })
    } else {
      userInfo.pearls = (userInfo.pearls || 0) + Math.floor(amount / 2)
      wx.showToast({
        title: `抓捕失败，获得 ${Math.floor(amount / 2)} 灵珠`,
        icon: 'none'
      })
    }
    
    app.globalData.userInfo = userInfo
    app.saveUserData()
  },

  getCaptureRate: function (rarity) {
    switch (rarity) {
      case 'common':
        return 0.7
      case 'rare':
        return 0.4
      case 'legendary':
        return 0.2
      default:
        return 0.5
    }
  },

  closeModal: function () {
    this.setData({ foundBeast: null })
  },

  closeSuccessModal: function () {
    this.setData({ 
      captureSuccess: false,
      capturedBeast: null 
    })
  },

  getSpotIcon: function (spotId) {
    const icons = {
      'erfeimu': '🏛️',
      'dongtingmiao': '⛩️',
      'liuyijing': '⛲',
      'feilaizhong': '🔔',
      'langyinting': '🏯',
      'entrance': '🚪',
      'youyuanqiao': '🌉',
      'xiangfeici': '🕌'
    }
    return icons[spotId] || '📍'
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

  getQualityText: function (quality) {
    return qualityTypes[quality]?.name || '普通'
  },

  getQualityColor: function (quality) {
    return qualityTypes[quality]?.color || '#9ca3af'
  },

  // ========== 探索系统功能 ==========
  
  onShow: function () {
    // 每次页面显示时更新捆仙索数量（确保从珍宝阁购买后能看到更新）
    this.loadKunXianSuo()
    // 加载探索中的灵兽
    this.loadExploringBeasts()
  },

  loadExploringBeasts: function () {
    const userInfo = app.globalData.userInfo || {}
    const exploring = userInfo.exploringBeasts || []
    const now = Date.now()
    
    // 过滤掉已完成的探索任务并预计算进度和剩余时间
    const activeExploring = exploring.filter(item => item.endTime > now).map(item => {
      const total = item.endTime - item.startTime
      const elapsed = now - item.startTime
      const progress = Math.min(100, (elapsed / total) * 100)
      
      const remaining = item.endTime - now
      let remainingTime = ''
      const hours = Math.floor(remaining / 3600000)
      const minutes = Math.floor((remaining % 3600000) / 60000)
      const seconds = Math.floor((remaining % 60000) / 1000)
      
      if (hours > 0) {
        remainingTime = `${hours}时${minutes}分${seconds}秒`
      } else if (minutes > 0) {
        remainingTime = `${minutes}分${seconds}秒`
      } else {
        remainingTime = `${seconds}秒`
      }
      
      return {
        ...item,
        progress: progress,
        remainingTime: remainingTime
      }
    })
    
    this.setData({
      exploringBeasts: activeExploring
    })
    
    // 检查是否有探索完成的任务
    this.checkCompletedExplorations(exploring, activeExploring)
  },

  checkCompletedExplorations: function (allExploring, activeExploring) {
    const completed = allExploring.filter(item => item.endTime <= Date.now())
    
    if (completed.length > 0) {
      completed.forEach(item => {
        this.showExploreReward(item)
      })
      
      // 更新用户数据，移除已完成的任务
      const userInfo = app.globalData.userInfo
      userInfo.exploringBeasts = activeExploring
      app.globalData.userInfo = userInfo
      app.saveUserData()
    }
  },

  openExplorePanel: function () {
    // 获取可派遣的灵兽（排除正在探索的）
    const exploringUids = new Set(this.data.exploringBeasts.map(b => b.uid))
    const availableBeasts = app.globalData.beasts.filter(b => !exploringUids.has(b.uid))
    
    this.setData({
      showExplorePanel: true,
      availableBeasts: availableBeasts,
      selectedBeast: null,
      selectedBeastUid: '',
      selectedDuration: EXPLORE_DURATIONS[0],
      selectedDurationId: 1
    })
  },

  closeExplorePanel: function () {
    this.setData({
      showExplorePanel: false,
      selectedBeast: null
    })
  },

  selectBeastForExplore: function (e) {
    const uid = e.currentTarget.dataset.uid
    const beast = app.globalData.beasts.find(b => b.uid === uid)
    
    this.setData({
      selectedBeast: beast,
      selectedBeastUid: beast ? beast.uid : ''
    })
  },

  selectDuration: function (e) {
    const durationId = parseInt(e.currentTarget.dataset.id)
    const duration = EXPLORE_DURATIONS.find(d => d.id === durationId)
    
    if (duration) {
      this.setData({
        selectedDuration: duration,
        selectedDurationId: durationId
      })
    }
  },

  startExplore: function () {
    const { selectedBeast, selectedDuration } = this.data
    
    if (!selectedBeast) {
      wx.showToast({
        title: '请选择灵兽',
        icon: 'none'
      })
      return
    }
    
    const now = Date.now()
    const endTime = now + selectedDuration.duration
    
    // 创建探索记录
    const exploreRecord = {
      uid: selectedBeast.uid,
      icon: selectedBeast.icon,
      name: selectedBeast.name,
      startTime: now,
      endTime: endTime,
      duration: selectedDuration.duration,
      bonus: selectedDuration.bonus
    }
    
    // 更新用户数据
    const userInfo = app.globalData.userInfo || {}
    const exploringBeasts = userInfo.exploringBeasts || []
    exploringBeasts.push(exploreRecord)
    userInfo.exploringBeasts = exploringBeasts
    app.globalData.userInfo = userInfo
    app.saveUserData()
    
    // 更新页面数据
    this.setData({
      exploringBeasts: [...this.data.exploringBeasts, exploreRecord],
      showExplorePanel: false,
      selectedBeast: null
    })
    
    wx.showToast({
      title: `${selectedBeast.name} 出发探索！`,
      icon: 'success'
    })
    
    // 启动探索计时器
    this.startExploreTimer(endTime)
  },

  startExploreTimer: function (endTime) {
    const interval = setInterval(() => {
      const now = Date.now()
      if (now >= endTime) {
        clearInterval(interval)
        this.loadExploringBeasts()
      } else {
        // 更新进度显示
        this.setData({
          exploringBeasts: this.data.exploringBeasts.map(item => {
            if (item.endTime === endTime) {
              return { ...item }
            }
            return item
          })
        })
      }
    }, 1000)
  },

  getExploreProgress: function (item) {
    const total = item.endTime - item.startTime
    const elapsed = Date.now() - item.startTime
    return Math.min(100, (elapsed / total) * 100)
  },

  getExploreRemainingTime: function (item) {
    const remaining = item.endTime - Date.now()
    
    if (remaining <= 0) {
      return '已完成'
    }
    
    const hours = Math.floor(remaining / 3600000)
    const minutes = Math.floor((remaining % 3600000) / 60000)
    const seconds = Math.floor((remaining % 60000) / 1000)
    
    if (hours > 0) {
      return `${hours}时${minutes}分${seconds}秒`
    } else if (minutes > 0) {
      return `${minutes}分${seconds}秒`
    } else {
      return `${seconds}秒`
    }
  },

  showExploreReward: function (exploreRecord) {
    // 生成奖励
    const rewards = this.generateExploreRewards(exploreRecord.bonus)
    
    let rewardText = `${exploreRecord.name} 探索归来！\n\n获得奖励：\n`
    
    // 发放奖励
    const userInfo = app.globalData.userInfo || { silver: 0, pearls: 0, essence: 0 }
    
    if (rewards.silver > 0) {
      userInfo.silver = (userInfo.silver || 0) + rewards.silver
      rewardText += `💰 银票 x${rewards.silver}\n`
    }
    
    if (rewards.pearls > 0) {
      userInfo.pearls = (userInfo.pearls || 0) + rewards.pearls
      rewardText += `💎 灵珠 x${rewards.pearls}\n`
    }
    
    if (rewards.essence > 0) {
      userInfo.essence = (userInfo.essence || 0) + rewards.essence
      rewardText += `✨ 灵气 x${rewards.essence}\n`
    }
    
    app.globalData.userInfo = userInfo
    app.saveUserData()
    
    wx.showModal({
      title: '🎉 探索完成！',
      content: rewardText,
      showCancel: false
    })
  },

  generateExploreRewards: function (bonus) {
    const rewards = {
      silver: 0,
      pearls: 0,
      essence: 0
    }
    
    // 基础奖励范围
    const baseSilver = Math.floor((20 + Math.random() * 30) * bonus)
    const basePearls = Math.floor((5 + Math.random() * 10) * bonus)
    const baseEssence = Math.floor((10 + Math.random() * 20) * bonus)
    
    // 随机决定奖励类型（模拟不同探索结果）
    const rand = Math.random()
    
    if (rand < 0.5) {
      // 主要获得银票
      rewards.silver = baseSilver * 2
      rewards.pearls = Math.floor(basePearls * 0.5)
      rewards.essence = Math.floor(baseEssence * 0.5)
    } else if (rand < 0.8) {
      // 均衡奖励
      rewards.silver = baseSilver
      rewards.pearls = basePearls
      rewards.essence = baseEssence
    } else {
      // 稀有奖励（灵珠为主）
      rewards.silver = Math.floor(baseSilver * 0.5)
      rewards.pearls = basePearls * 2
      rewards.essence = baseEssence * 1.5
    }
    
    return rewards
  }
})