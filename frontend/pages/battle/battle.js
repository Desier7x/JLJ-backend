const app = getApp()
import { beastTypes } from '../../data/beasts.js'

// 兵器列表
const weapons = [
  { id: 1, name: '长剑', icon: '⚔️', damage: 15, type: 'slash' },
  { id: 2, name: '巨锤', icon: '🔨', damage: 25, type: 'crush' },
  { id: 3, name: '法杖', icon: '🪄', damage: 20, type: 'magic' },
  { id: 4, name: '弓箭', icon: '🏹', damage: 18, type: 'pierce' },
  { id: 5, name: '匕首', icon: '🗡️', damage: 12, type: 'quick' }
]

Page({
  data: {
    playerBeast: null,
    enemyBeast: null,
    playerBeasts: [],
    selectedBeasts: [], // 选中的3个灵兽
    showBeastSelect: true,
    currentRound: 1,
    battleLog: [],
    playerHpPercent: 100,
    enemyHpPercent: 100,
    battleEnd: false,
    isWin: false,
    expReward: 0,
    playerAnim: '',
    enemyAnim: '',
    // 动画相关
    playerX: 0,
    playerY: 0,
    enemyX: 0,
    enemyY: 0,
    playerBrightness: 1,
    enemyBrightness: 1,
    enemyDamage: null,
    playerDamage: null,
    playerHeal: null,
    showHitEffect: false,
    hitEffectLeft: 0,
    hitEffectTop: 0,
    // 兵器系统
    currentWeapon: weapons[0],
    weapons: weapons,
    // 自动战斗
    isAutoBattling: false,
    battleSpeed: 1,
    battleTimer: null,
    // 羁绊系统
    bonds: [], // 激活的羁绊
    bondBonus: { attack: 0, defense: 0 }, // 羁绊加成
    bondPreview: [], // 羁绊预览（用于WXML显示）
    playerBeastsWithSelected: [], // 带选中状态的灵兽列表（用于WXML显示）
    attackingIndex: -1, // 当前攻击中的玩家灵兽索引
    enemyAttackingIndex: -1 // 当前攻击中的敌人灵兽索引
  },

  onLoad: function () {
    this.initBattle()
  },

  onUnload: function () {
    if (this.data.battleTimer) {
      clearInterval(this.data.battleTimer)
    }
  },

  initBattle: function () {
    const beasts = app.globalData.beasts || []
    
    if (beasts.length === 0) {
      wx.showToast({
        title: '请先抓捕灵兽',
        icon: 'none'
      })
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/capture/capture'
        })
      }, 1500)
      return
    }

    // 生成带选中状态的灵兽列表
    const playerBeastsWithSelected = beasts.map((beast, index) => ({
      ...beast,
      isSelected: false,
      originalIndex: index
    }))

    this.setData({
      playerBeasts: beasts,
      playerBeastsWithSelected: playerBeastsWithSelected,
      showBeastSelect: true,
      battleEnd: false,
      isWin: false,
      isAutoBattling: false
    })
  },

  selectBattleBeast: function (e) {
    const index = e.currentTarget.dataset.index
    const selectedBeast = this.data.playerBeasts[index]
    let newSelectedBeasts = [...this.data.selectedBeasts]
    
    // 检查是否已选中
    const existingIndex = newSelectedBeasts.findIndex(b => b.uid === selectedBeast.uid)
    const isCurrentlySelected = existingIndex >= 0
    
    if (isCurrentlySelected) {
      // 取消选中
      newSelectedBeasts.splice(existingIndex, 1)
    } else if (newSelectedBeasts.length < 3) {
      // 添加选中（最多3个）
      newSelectedBeasts.push({ ...selectedBeast })
    } else {
      wx.showToast({
        title: '最多选择3个灵兽',
        icon: 'none'
      })
      return
    }
    
    // 更新 playerBeastsWithSelected 的选中状态
    const newPlayerBeastsWithSelected = [...this.data.playerBeastsWithSelected]
    newPlayerBeastsWithSelected[index] = {
      ...newPlayerBeastsWithSelected[index],
      isSelected: !isCurrentlySelected
    }
    
    // 计算羁绊预览
    const bondPreview = this.calculateBondPreview(newSelectedBeasts)
    
    this.setData({
      selectedBeasts: newSelectedBeasts,
      playerBeastsWithSelected: newPlayerBeastsWithSelected,
      bondPreview: bondPreview
    })
  },

  // 计算羁绊预览（返回字符串数组）
  calculateBondPreview: function (beasts) {
    if (beasts.length < 2) return []
    
    const result = this.calculateBonds(beasts)
    const preview = []
    
    if (result.bonus.attack > 0) {
      preview.push(`⚔️ 攻击力 +${result.bonus.attack * 100}%`)
    }
    if (result.bonus.defense > 0) {
      preview.push(`🛡️ 防御力 +${result.bonus.defense * 100}%`)
    }
    
    return preview.length > 0 ? preview : []
  },

  // 开始战斗
  startBattle: function () {
    const selectedBeasts = this.data.selectedBeasts
    
    if (selectedBeasts.length === 0) {
      wx.showToast({
        title: '请选择灵兽',
        icon: 'none'
      })
      return
    }
    
    // 计算羁绊加成
    const bondResult = this.calculateBonds(selectedBeasts)
    
    // 准备所有选中灵兽的战斗数据，应用羁绊加成
    const playerBeastsInBattle = selectedBeasts.map(beast => {
      let newBeast = { ...beast, currentHp: beast.maxHp }
      if (bondResult.bonus.attack > 0 || bondResult.bonus.defense > 0) {
        newBeast.stats = {
          ...newBeast.stats,
          attack: Math.floor(newBeast.stats.attack * (1 + bondResult.bonus.attack)),
          defense: Math.floor(newBeast.stats.defense * (1 + bondResult.bonus.defense))
        }
      }
      return newBeast
    })
    
    // 生成三个敌人灵兽
    const enemyBeastsInBattle = []
    for (let i = 0; i < 3; i++) {
      const enemy = this.generateEnemy()
      enemy.uid = 'enemy_' + Date.now() + '_' + i
      enemyBeastsInBattle.push(enemy)
    }

    let battleLog = [`${playerBeastsInBattle.map(b => b.name).join('、')} VS ${enemyBeastsInBattle.map(b => b.name).join('、')}！战斗开始！`]
    
    // 添加羁绊信息
    if (bondResult.bonds.length > 0) {
      battleLog.push(`✨ 激活羁绊：${bondResult.bonds.join('、')}`)
      if (bondResult.bonus.attack > 0) {
        battleLog.push(`⚔️ 攻击力提升 ${bondResult.bonus.attack * 100}%`)
      }
      if (bondResult.bonus.defense > 0) {
        battleLog.push(`🛡️ 防御力提升 ${bondResult.bonus.defense * 100}%`)
      }
    }

    this.setData({
      playerBeastsInBattle: playerBeastsInBattle,
      currentAttackerIndex: 0,
      currentDefenderIndex: 0, // 当前对战的敌人索引（车轮战）
      enemyBeastsInBattle: enemyBeastsInBattle,
      showBeastSelect: false,
      currentRound: 1,
      battleLog: battleLog,
      battleEnd: false,
      isWin: false,
      isAutoBattling: true,
      bonds: bondResult.bonds,
      bondBonus: bondResult.bonus
    })
    
    // 自动开始战斗
    setTimeout(() => {
      this.playerAttack()
    }, 1000)
  },

  // 移除已选中的灵兽
  removeSelectedBeast: function (e) {
    const uid = e.currentTarget.dataset.uid
    const newSelectedBeasts = this.data.selectedBeasts.filter(b => b.uid !== uid)
    
    // 更新 playerBeastsWithSelected 的选中状态
    const newPlayerBeastsWithSelected = this.data.playerBeastsWithSelected.map(beast => {
      if (beast.uid === uid) {
        return { ...beast, isSelected: false }
      }
      return beast
    })
    
    // 重新计算羁绊预览
    const bondPreview = this.calculateBondPreview(newSelectedBeasts)
    
    this.setData({
      selectedBeasts: newSelectedBeasts,
      playerBeastsWithSelected: newPlayerBeastsWithSelected,
      bondPreview: bondPreview
    })
  },

  // 计算羁绊
  calculateBonds: function (beasts) {
    const elementCounts = {}
    const bonds = []
    const bonus = { attack: 0, defense: 0 }
    
    // 统计各属性数量
    beasts.forEach(beast => {
      const element = beast.element || 'unknown'
      elementCounts[element] = (elementCounts[element] || 0) + 1
    })
    
    // 同属性2个：攻击+10%
    // 同属性3个：攻击+20%，防御+10%
    const elementNames = {
      gold: '金',
      wood: '木',
      water: '水',
      fire: '火',
      earth: '土'
    }
    
    Object.keys(elementCounts).forEach(element => {
      const count = elementCounts[element]
      const elementName = elementNames[element] || element
      
      if (count >= 2) {
        bonds.push(`${elementName}属性羁绊`)
        bonus.attack += 0.1 // 10%攻击加成
        
        if (count >= 3) {
          bonds.push(`${elementName}属性共鸣`)
          bonus.attack += 0.1 // 额外10%攻击加成
          bonus.defense += 0.1 // 10%防御加成
        }
      }
    })
    
    return { bonds, bonus }
  },

  generateEnemy: function () {
    const randomIndex = Math.floor(Math.random() * beastTypes.length)
    const baseBeast = beastTypes[randomIndex]
    const level = Math.floor(Math.random() * 3) + 1

    return {
      ...baseBeast,
      uid: 'enemy_' + Date.now(),
      level,
      exp: 0,
      maxHp: baseBeast.baseStats.hp + level * 10,
      currentHp: baseBeast.baseStats.hp + level * 10,
      stats: {
        ...baseBeast.baseStats,
        hp: baseBeast.baseStats.hp + level * 10,
        attack: baseBeast.baseStats.attack + level * 3,
        defense: baseBeast.baseStats.defense + level * 2,
        speed: baseBeast.baseStats.speed + level * 1
      }
    }
  },

  // 计算伤害
  calculateDamage: function (attacker, defender) {
    const baseDamage = attacker.stats.attack + this.data.currentWeapon.damage
    const defense = defender.stats.defense
    const damage = Math.max(1, baseDamage - defense * 0.5 + Math.floor(Math.random() * 10))
    return damage
  },

  // 玩家攻击（车轮战模式）
  playerAttack: function () {
    if (this.data.battleEnd || !this.data.isAutoBattling) return

    const playerBeasts = this.data.playerBeastsInBattle
    const enemyBeasts = this.data.enemyBeastsInBattle
    const currentDefenderIndex = this.data.currentDefenderIndex
    
    // 找到当前对战位置的玩家灵兽（必须活着）
    let attackerIndex = -1
    for (let i = 0; i < playerBeasts.length; i++) {
      if (playerBeasts[i].currentHp > 0) {
        attackerIndex = i
        break
      }
    }
    
    if (attackerIndex === -1) {
      this.endBattle(false)
      return
    }
    
    // 检查当前对战的敌人是否活着
    if (currentDefenderIndex >= enemyBeasts.length || enemyBeasts[currentDefenderIndex].currentHp <= 0) {
      // 当前敌人已死，找下一个活着的敌人
      let nextDefenderIndex = -1
      for (let i = currentDefenderIndex + 1; i < enemyBeasts.length; i++) {
        if (enemyBeasts[i].currentHp > 0) {
          nextDefenderIndex = i
          break
        }
      }
      
      if (nextDefenderIndex === -1) {
        // 所有敌人都死了，玩家胜利
        this.endBattle(true)
        return
      }
      
      this.setData({ currentDefenderIndex: nextDefenderIndex })
      return setTimeout(() => this.playerAttack(), 300)
    }
    
    const currentBeast = playerBeasts[attackerIndex]
    const targetEnemy = enemyBeasts[currentDefenderIndex]
    const damage = this.calculateDamage(currentBeast, targetEnemy)
    const newEnemyHp = Math.max(0, targetEnemy.currentHp - damage)

    const log = `${currentBeast.name} 攻击 ${targetEnemy.name}，造成 ${damage} 点伤害！`

    // 更新敌人灵兽状态
    const newEnemyBeasts = [...enemyBeasts]
    newEnemyBeasts[currentDefenderIndex] = { ...newEnemyBeasts[currentDefenderIndex], currentHp: newEnemyHp }
    
    this.setData({
      enemyBeastsInBattle: newEnemyBeasts,
      battleLog: [...this.data.battleLog, log],
      attackingIndex: attackerIndex
    })

    // 动画结束后清除攻击状态
    setTimeout(() => {
      this.setData({ attackingIndex: -1 })
    }, 500)

    // 检查被攻击的敌人是否死亡
    if (newEnemyHp <= 0) {
      this.setData({
        battleLog: [...this.data.battleLog, `${targetEnemy.name} 被击败！`]
      })
      
      // 检查所有敌人是否都死亡
      const allEnemiesDead = newEnemyBeasts.every(b => b.currentHp <= 0)
      if (allEnemiesDead) {
        this.endBattle(true)
        return
      }
      
      // 敌人死亡，自动找下一个敌人
      setTimeout(() => {
        this.playerAttack()
      }, 600)
    } else {
      // 敌人还活着，敌人回合
      setTimeout(() => {
        this.enemyAttack()
      }, 600)
    }
  },

  // 敌人攻击（车轮战模式）
  enemyAttack: function () {
    if (this.data.battleEnd || !this.data.isAutoBattling) return

    const playerBeasts = this.data.playerBeastsInBattle
    const enemyBeasts = this.data.enemyBeastsInBattle
    const currentDefenderIndex = this.data.currentDefenderIndex
    
    // 检查当前对战的敌人是否活着
    if (currentDefenderIndex >= enemyBeasts.length || enemyBeasts[currentDefenderIndex].currentHp <= 0) {
      // 当前敌人已死，找下一个活着的敌人
      let nextDefenderIndex = -1
      for (let i = currentDefenderIndex + 1; i < enemyBeasts.length; i++) {
        if (enemyBeasts[i].currentHp > 0) {
          nextDefenderIndex = i
          break
        }
      }
      
      if (nextDefenderIndex === -1) {
        // 所有敌人都死了，玩家胜利
        this.endBattle(true)
        return
      }
      
      this.setData({ currentDefenderIndex: nextDefenderIndex })
      return setTimeout(() => this.enemyAttack(), 300)
    }
    
    const currentEnemy = enemyBeasts[currentDefenderIndex]
    
    // 找到当前对战位置的玩家灵兽（必须活着）
    let targetIndex = -1
    for (let i = 0; i < playerBeasts.length; i++) {
      if (playerBeasts[i].currentHp > 0) {
        targetIndex = i
        break
      }
    }
    
    if (targetIndex === -1) {
      this.endBattle(false)
      return
    }
    
    const targetBeast = playerBeasts[targetIndex]
    const damage = this.calculateDamage(currentEnemy, targetBeast)
    const newTargetHp = Math.max(0, targetBeast.currentHp - damage)

    const log = `${currentEnemy.name} 攻击 ${targetBeast.name}，造成 ${damage} 点伤害！`

    // 更新被攻击灵兽的血量
    const newPlayerBeasts = [...playerBeasts]
    newPlayerBeasts[targetIndex] = { ...newPlayerBeasts[targetIndex], currentHp: newTargetHp }

    this.setData({
      playerBeastsInBattle: newPlayerBeasts,
      battleLog: [...this.data.battleLog, log],
      enemyAttackingIndex: currentDefenderIndex
    })

    // 动画结束后清除攻击状态
    setTimeout(() => {
      this.setData({ enemyAttackingIndex: -1 })
    }, 500)

    // 检查被攻击的灵兽是否死亡
    if (newTargetHp <= 0) {
      this.setData({
        battleLog: [...this.data.battleLog, `${targetBeast.name} 被击败！`]
      })
      
      // 检查所有玩家灵兽是否都死亡
      const allDead = newPlayerBeasts.every(b => b.currentHp <= 0)
      if (allDead) {
        this.endBattle(false)
        return
      }
      
      // 玩家灵兽死亡，自动找下一个玩家灵兽继续对战
      setTimeout(() => {
        this.playerAttack()
      }, 600)
    } else {
      // 玩家灵兽还活着，玩家回合
      setTimeout(() => {
        this.playerAttack()
      }, 600)
    }
  },

  // 开始自动战斗
  startAutoBattle: function () {
    if (this.data.battleEnd) return

    this.setData({ isAutoBattling: true })

    // 开始循环攻击
    const battleLoop = () => {
      if (!this.data.isAutoBattling || this.data.battleEnd) return
      
      this.playerAttack()

      // 设置下一轮攻击
      setTimeout(() => {
        battleLoop()
      }, 2000 / this.data.battleSpeed)
    }

    // 立即开始第一轮攻击
    setTimeout(() => {
      battleLoop()
    }, 500)
  },

  // 设置战斗速度
  setSpeed: function (e) {
    const speed = parseFloat(e.currentTarget.dataset.speed)
    this.setData({ battleSpeed: speed })
  },

  endBattle: function (win) {
    let expReward = 0
    if (win && this.data.enemyBeastsInBattle && this.data.enemyBeastsInBattle.length > 0) {
      expReward = this.data.enemyBeastsInBattle.reduce((sum, b) => sum + b.level * 20 + 10, 0)
    }

    this.setData({
      battleEnd: true,
      isWin: win,
      expReward,
      isAutoBattling: false
    })

    if (win) {
      if (app.globalData.userInfo) {
        app.updateExp(expReward)
      }
      
      const playerBeasts = this.data.playerBeastsInBattle
      playerBeasts.forEach(beast => {
        const beastIndex = app.globalData.beasts.findIndex(b => b.uid === beast.uid)
        if (beastIndex !== -1) {
          const expPerBeast = Math.floor(expReward / playerBeasts.length)
          app.globalData.beasts[beastIndex].exp += expPerBeast
          const expNeeded = app.globalData.beasts[beastIndex].level * 50
          if (app.globalData.beasts[beastIndex].exp >= expNeeded) {
            app.globalData.beasts[beastIndex].level++
            app.globalData.beasts[beastIndex].exp -= expNeeded
            app.globalData.beasts[beastIndex].maxHp += 10
            app.globalData.beasts[beastIndex].stats.attack += 3
            app.globalData.beasts[beastIndex].stats.defense += 2
          }
        }
      })
      app.saveBeastsData()
      
      wx.showToast({
        title: `获得 ${expReward} 经验！`,
        icon: 'success',
        duration: 2000
      })
    }
  },

  // 更新灵兽经验
  updateBeastExp: function (exp) {
    const beastIndex = app.globalData.beasts.findIndex(b => b.uid === this.data.playerBeast.uid)
    if (beastIndex !== -1) {
      app.globalData.beasts[beastIndex].exp += exp
      const expNeeded = app.globalData.beasts[beastIndex].level * 50
      
      if (app.globalData.beasts[beastIndex].exp >= expNeeded) {
        app.globalData.beasts[beastIndex].level++
        app.globalData.beasts[beastIndex].exp -= expNeeded
        app.globalData.beasts[beastIndex].maxHp += 10
        app.globalData.beasts[beastIndex].stats.attack += 3
        app.globalData.beasts[beastIndex].stats.defense += 2
      }
      
      app.saveBeastsData()
    }
  },

  restartBattle: function () {
    this.initBattle()
  },

  goBack: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  getSkillIcon: function (index) {
    const icons = ['⚔️', '🛡️', '💚']
    return icons[index] || '✨'
  }
})