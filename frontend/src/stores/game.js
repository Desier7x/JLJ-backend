// 全局游戏状态（替代原微信小程序的 getApp().globalData）
// 数据层行为对齐原 utils/cloudDB.js 的本地存储实现（enableCloud=false 时的等价逻辑）
import { defineStore } from 'pinia'
import { getStorage, setStorage, removeStorage, KEYS } from '../utils/storage'

// 初始默认资源，与老小程序 initDefaultValues 保持一致
function defaultUserInfo() {
  return {
    nickname: '驯兽师',
    level: 1,
    exp: 0,
    avatar: '🐉',
    silver: 100,
    pearls: 10,
    essence: 0,
    kunxianSuo: 3,
  }
}

export const useGameStore = defineStore('game', {
  state: () => ({
    token: '',
    openid: '',
    userInfo: null,
    beasts: [],
    currentBeast: null,
    jingShanIslandArea: {
      latitude: 29.3375,
      longitude: 113.0825,
      radius: 1000,
    },
  }),

  actions: {
    // 应用启动时从本地存储恢复
    initFromStorage() {
      this.token = getStorage(KEYS.TOKEN, '') || ''
      this.openid = getStorage(KEYS.OPENID, '') || ''
      this.loadUserData()
    },

    // 从本地读取 userInfo / beasts（对应 cloudDB.loadAllData 的本地降级路径）
    loadUserData() {
      const local = getStorage(KEYS.BEAST_DATA)
      if (local) {
        this.userInfo = local.userInfo || this.userInfo
        this.beasts = local.beasts || []
      }
      this.initDefaultValues()
    },

    // 初始化默认值（对应 app.js initDefaultValues）
    initDefaultValues() {
      if (!this.userInfo) {
        this.userInfo = defaultUserInfo()
      } else {
        const defaults = { silver: 0, pearls: 0, essence: 0, kunxianSuo: 0 }
        Object.keys(defaults).forEach((key) => {
          if (this.userInfo[key] === undefined) {
            this.userInfo[key] = defaults[key]
          }
        })
      }
      this.persist()
    },

    // 生成/获取本地 openid（对应 cloudDB.getOpenId 的纯本地实现）
    getOpenId() {
      if (this.openid) {
        return this.openid
      }
      const stored = getStorage(KEYS.OPENID, '')
      if (stored) {
        this.openid = stored
        return stored
      }
      const temp = 'local_user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      this.openid = temp
      setStorage(KEYS.OPENID, temp)
      return temp
    },

    // 登录成功后写入鉴权信息与用户资料
    setAuth(token, user) {
      if (token) {
        this.token = token
        setStorage(KEYS.TOKEN, token)
      }
      if (user) {
        this.userInfo = { ...defaultUserInfo(), ...this.userInfo, ...user }
        this.persist()
      }
    },

    // 持久化 userInfo + beasts 到本地（键名沿用 beastData）
    persist() {
      setStorage(KEYS.BEAST_DATA, {
        userInfo: this.userInfo,
        beasts: this.beasts,
      })
    },

    // 保存用户信息（对应 app.saveUserData）
    saveUserData(userInfo) {
      if (userInfo) {
        this.userInfo = userInfo
      }
      this.persist()
    },

    // 保存灵兽列表（对应 app.saveBeastsData）
    saveBeastsData(beasts) {
      if (beasts) {
        this.beasts = beasts
      }
      this.persist()
    },

    // 添加灵兽（对应 app.addBeast）
    addBeast(beast) {
      this.beasts.push(beast)
      this.persist()
    },

    // 选择当前灵兽（对应 app.selectBeast）
    selectBeast(index) {
      this.currentBeast = this.beasts[index]
    },

    // 更新经验值并处理升级（对应 app.updateExp）
    updateExp(exp) {
      if (!this.userInfo) return
      this.userInfo.exp += exp
      const expNeeded = this.userInfo.level * 100
      if (this.userInfo.exp >= expNeeded) {
        this.userInfo.level++
        this.userInfo.exp -= expNeeded
      }
      this.persist()
    },

    // 退出登录 / 清除数据
    clearAll() {
      removeStorage(KEYS.BEAST_DATA)
      removeStorage(KEYS.GAME_STATS)
      this.beasts = []
      this.currentBeast = null
      this.userInfo = defaultUserInfo()
      this.persist()
    },
  },
})
