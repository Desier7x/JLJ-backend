const app = getApp()
import { jingShanSpots, getRandomBeast } from '../../data/beasts.js'

Page({
  data: {
    currentLocation: '获取位置中...',
    isInArea: false,
    scanning: false,
    foundBeast: null,
    captureSuccess: false,
    capturedBeast: null,
    nearbySpots: []
  },

  onLoad: function () {
    this.getLocation()
  },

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
    if (!this.data.isInArea) {
      wx.showToast({
        title: '请前往君山岛景区',
        icon: 'none'
      })
      return
    }

    if (this.data.scanning) return

    this.setData({ scanning: true })

    setTimeout(() => {
      const nearbySpots = this.data.nearbySpots
      const closeSpot = nearbySpots.find(s => s.distance < 100)
      
      if (closeSpot) {
        const beast = getRandomBeast(closeSpot.id)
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
    const spot = this.data.nearbySpots.find(s => s.id === spotId)
    
    if (spot && spot.distance < 100) {
      this.setData({ scanning: true })
      
      setTimeout(() => {
        const beast = getRandomBeast(spotId)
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
      }, 1500)
    } else {
      wx.showToast({
        title: '请靠近景点',
        icon: 'none'
      })
    }
  },

  attemptCapture: function () {
    const beast = this.data.foundBeast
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
      wx.showToast({
        title: '抓捕失败，灵兽逃跑了',
        icon: 'none'
      })
      this.closeModal()
    }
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
  }
})