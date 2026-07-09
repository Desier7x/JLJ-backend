const app = getApp()
const cloudDB = require('../../utils/cloudDB.js')

Page({
  data: {
    nickname: '',
    selectedAvatar: 0,
    agreed: false,
    avatarList: ['🐉', '🦅', '🐲', '🦄', '🐺', '🦊', '🐻', '🐰'],
    loginText: '授权登录',
    canLogin: false,
    loading: false
  },

  onLoad: function () {
    this.checkLoginStatus()
  },

  onShow: function () {
    this.checkLoginStatus()
  },

  checkLoginStatus: async function () {
    // 显示加载状态
    wx.showLoading({
      title: '检查登录状态...',
      mask: true
    })

    try {
      // 尝试从云端获取用户信息
      const userInfo = await cloudDB.getUser()
      
      wx.hideLoading()

      if (userInfo && userInfo.nickname && userInfo.nickname !== '驯兽师') {
        // 已登录，跳转到首页
        app.globalData.userInfo = userInfo
        wx.switchTab({
          url: '/pages/index/index'
        })
      } else {
        // 未登录，显示登录页面
        this.setData({ loading: false })
      }
    } catch (e) {
      wx.hideLoading()
      console.error('检查登录状态失败', e)
      // 使用本地存储作为降级方案
      const localData = wx.getStorageSync('beastData')
      if (localData && localData.userInfo && localData.userInfo.nickname && localData.userInfo.nickname !== '驯兽师') {
        app.globalData.userInfo = localData.userInfo
        wx.switchTab({
          url: '/pages/index/index'
        })
      }
    }
  },

  onNicknameInput: function (e) {
    this.setData({
      nickname: e.detail.value
    })
    this.updateLoginButton()
  },

  selectAvatar: function (e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      selectedAvatar: index
    })
  },

  onAgreementChange: function (e) {
    this.setData({
      agreed: e.detail.value.includes('agree')
    })
    this.updateLoginButton()
  },

  updateLoginButton: function () {
    const canLogin = this.data.nickname.trim().length > 0 && this.data.agreed
    this.setData({
      canLogin: canLogin,
      loginText: canLogin ? '授权登录' : '请完善信息'
    })
  },

  handleLogin: async function () {
    if (!this.data.canLogin || this.data.loading) return

    this.setData({ loading: true })

    wx.showLoading({
      title: '登录中...',
      mask: true
    })

    try {
      // 准备登录数据（不调用微信用户信息接口，避免安全校验问题）
      const loginData = {
        nickname: this.data.nickname.trim() || '驯兽师',
        avatar: this.data.avatarList[this.data.selectedAvatar],
        avatarUrl: '',
        gender: 0,
        city: '',
        province: '',
        country: '',
        level: 1,
        exp: 0,
        loginTime: Date.now()
      }

      // 保存到云数据库
      const saveResult = await cloudDB.saveUser(loginData)
      
      if (saveResult.success) {
        app.globalData.userInfo = loginData
        
        wx.hideLoading()
        
        wx.showToast({
          title: saveResult.local ? '登录成功(本地)' : '登录成功',
          icon: 'success',
          duration: 1500
        })

        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      } else {
        throw new Error('保存失败')
      }
    } catch (e) {
      wx.hideLoading()
      console.error('登录失败', e)
      
      // 降级到本地存储
      const loginData = {
        nickname: this.data.nickname.trim() || '驯兽师',
        avatar: this.data.avatarList[this.data.selectedAvatar],
        level: 1,
        exp: 0,
        loginTime: Date.now()
      }
      
      app.globalData.userInfo = loginData
      
      // 保存到本地
      wx.setStorageSync('beastData', {
        beasts: app.globalData.beasts,
        userInfo: loginData
      })

      wx.showToast({
        title: '登录成功(本地)',
        icon: 'success',
        duration: 1500
      })

      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    }
  },

  showAgreement: function () {
    wx.showModal({
      title: '用户协议',
      content: '1. 本游戏仅供娱乐使用\n2. 请保护好个人账号信息\n3. 游戏内虚拟财产不具有真实价值\n4. 请遵守当地法律法规\n5. 尊重其他玩家，友好游戏',
      showCancel: false,
      confirmText: '我知道了'
    })
  }
})