const app = getApp()
import { beastTypes, skillEffects, calculateDamage, calculateHeal, calculateDefense } from '../../data/beasts.js'

Page({
  data: {
    playerBeast: null,
    enemyBeast: null,
    playerSkills: [],
    currentRound: 1,
    battleLog: [],
    playerHpPercent: 100,
    enemyHpPercent: 100,
    battleEnd: false,
    isWin: false,
    expReward: 0,
    playerAnim: '',
    enemyAnim: '',
    skillAnim: ''
  },

  onLoad: function () {
    this.initBattle()
  },

  initBattle: function () {
    const playerBeast = app.globalData.currentBeast || app.globalData.beasts[0]
    const enemyBeast = this.generateEnemy()

    this.setData({
      playerBeast: { ...playerBeast, currentHp: playerBeast.maxHp },
      enemyBeast: { ...enemyBeast, currentHp: enemyBeast.maxHp },
      playerSkills: playerBeast.skills,
      currentRound: 1,
      battleLog: ['战斗开始！'],
      playerHpPercent: 100,
      enemyHpPercent: 100,
      battleEnd: false,
      isWin: false
    })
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

  useSkill: function (e) {
    if (this.data.battleEnd) return

    const skill = e.currentTarget.dataset.skill
    const effect = skillEffects[skill]

    if (!effect) return

    this.setData({
      playerAnim: 'animate-shake',
      enemyAnim: ''
    })

    setTimeout(() => {
      this.setData({ playerAnim: '' })
    }, 300)

    let log = `${this.data.playerBeast.name} 使用了 ${skill}！`

    if (effect.type === 'attack') {
      const damage = calculateDamage(this.data.playerBeast, this.data.enemyBeast, skill)
      const newEnemyHp = Math.max(0, this.data.enemyBeast.currentHp - damage)
      const enemyHpPercent = (newEnemyHp / this.data.enemyBeast.maxHp) * 100

      log += ` 造成 ${damage} 点伤害！`

      this.setData({
        enemyBeast: { ...this.data.enemyBeast, currentHp: newEnemyHp },
        enemyHpPercent,
        battleLog: [...this.data.battleLog, log],
        enemyAnim: 'animate-shake'
      })

      setTimeout(() => {
        this.setData({ enemyAnim: '' })
      }, 300)

      if (newEnemyHp <= 0) {
        this.endBattle(true)
        return
      }
    } else if (effect.type === 'heal') {
      const heal = calculateHeal(this.data.playerBeast, skill)
      const newPlayerHp = Math.min(this.data.playerBeast.maxHp, this.data.playerBeast.currentHp + heal)
      const playerHpPercent = (newPlayerHp / this.data.playerBeast.maxHp) * 100

      log += ` 恢复 ${heal} 点生命！`

      this.setData({
        playerBeast: { ...this.data.playerBeast, currentHp: newPlayerHp },
        playerHpPercent,
        battleLog: [...this.data.battleLog, log]
      })
    } else if (effect.type === 'defense') {
      const defense = calculateDefense(this.data.playerBeast, skill)
      const newDefense = this.data.playerBeast.stats.defense + defense

      log += ` 提升 ${defense} 点防御！`

      this.setData({
        playerBeast: {
          ...this.data.playerBeast,
          stats: { ...this.data.playerBeast.stats, defense: newDefense }
        },
        battleLog: [...this.data.battleLog, log]
      })
    }

    setTimeout(() => {
      this.enemyTurn()
    }, 1000)
  },

  enemyTurn: function () {
    if (this.data.battleEnd) return

    const enemySkills = this.data.enemyBeast.skills
    const randomSkill = enemySkills[Math.floor(Math.random() * enemySkills.length)]
    const effect = skillEffects[randomSkill]

    this.setData({
      enemyAnim: 'animate-bounce'
    })

    setTimeout(() => {
      this.setData({ enemyAnim: '' })
    }, 300)

    let log = `${this.data.enemyBeast.name} 使用了 ${randomSkill}！`

    if (effect.type === 'attack') {
      const damage = calculateDamage(this.data.enemyBeast, this.data.playerBeast, randomSkill)
      const newPlayerHp = Math.max(0, this.data.playerBeast.currentHp - damage)
      const playerHpPercent = (newPlayerHp / this.data.playerBeast.maxHp) * 100

      log += ` 造成 ${damage} 点伤害！`

      this.setData({
        playerBeast: { ...this.data.playerBeast, currentHp: newPlayerHp },
        playerHpPercent,
        battleLog: [...this.data.battleLog, log],
        playerAnim: 'animate-shake'
      })

      setTimeout(() => {
        this.setData({ playerAnim: '' })
      }, 300)

      if (newPlayerHp <= 0) {
        this.endBattle(false)
        return
      }
    } else if (effect.type === 'heal') {
      const heal = calculateHeal(this.data.enemyBeast, randomSkill)
      const newEnemyHp = Math.min(this.data.enemyBeast.maxHp, this.data.enemyBeast.currentHp + heal)
      const enemyHpPercent = (newEnemyHp / this.data.enemyBeast.maxHp) * 100

      log += ` 恢复 ${heal} 点生命！`

      this.setData({
        enemyBeast: { ...this.data.enemyBeast, currentHp: newEnemyHp },
        enemyHpPercent,
        battleLog: [...this.data.battleLog, log]
      })
    } else if (effect.type === 'defense') {
      const defense = calculateDefense(this.data.enemyBeast, randomSkill)
      const newDefense = this.data.enemyBeast.stats.defense + defense

      log += ` 提升 ${defense} 点防御！`

      this.setData({
        enemyBeast: {
          ...this.data.enemyBeast,
          stats: { ...this.data.enemyBeast.stats, defense: newDefense }
        },
        battleLog: [...this.data.battleLog, log]
      })
    }

    this.setData({
      currentRound: this.data.currentRound + 1
    })
  },

  endBattle: function (win) {
    const expReward = win ? this.data.enemyBeast.level * 20 + 10 : 0

    this.setData({
      battleEnd: true,
      isWin: win,
      expReward
    })

    if (win) {
      app.updateExp(expReward)
    }
  },

  restartBattle: function () {
    this.initBattle()
  },

  goBack: function () {
    wx.navigateBack()
  },

  getSkillIcon: function (index) {
    const icons = ['⚔️', '🛡️', '💚']
    return icons[index] || '✨'
  }
})