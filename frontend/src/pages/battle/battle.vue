<template>
  <view class="container">
    <view v-if="showBeastSelect" class="beast-select-overlay">
      <view class="beast-select-modal">
        <text class="select-title">🐉 选择出战灵兽</text>
        <text class="select-subtitle">（最多选择3个，同属性可激活羁绊）</text>

        <view class="selected-beasts" v-if="selectedBeasts.length > 0">
          <text class="selected-title">已选择 ({{ selectedBeasts.length }}/3)</text>
          <view class="selected-list">
            <view v-for="item in selectedBeasts" :key="item.uid" class="selected-item">
              <view class="selected-icon">{{ item.icon }}</view>
              <view class="selected-info">
                <text class="selected-name">{{ item.name }}</text>
                <text class="selected-element">{{ item.displayElement }}</text>
              </view>
              <view class="selected-remove" @click="removeSelectedBeast(item.uid)">×</view>
            </view>
          </view>

          <view v-if="selectedBeasts.length >= 2 && bondPreview.length > 0" class="bond-preview">
            <text class="bond-title">✨ 羁绊预览</text>
            <view class="bond-info">
              <view v-for="(item, index) in bondPreview" :key="index" class="bond-item">
                <text>{{ item }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="beast-select-list">
          <view v-for="item in playerBeastsWithSelected" :key="item.uid"
                class="select-beast-card" :class="{ selected: item.isSelected }"
                @click="selectBattleBeast(item.originalIndex)">
            <view class="select-beast-icon">{{ item.icon }}</view>
            <view class="select-beast-info">
              <text class="select-beast-name">{{ item.name }}</text>
              <text class="select-beast-lvl">Lv.{{ item.level }}</text>
              <view class="select-hp-bar">
                <view class="select-hp-fill" :style="{ width: (item.currentHp / item.maxHp) * 100 + '%' }"></view>
              </view>
              <text class="select-hp-text">{{ item.currentHp }}/{{ item.maxHp }}</text>
            </view>
            <view class="select-beast-element" :data-element="item.element">{{ item.displayElement }}</view>
            <view v-if="item.isSelected" class="selected-mark">✓</view>
          </view>
        </view>

        <view class="select-actions">
          <view class="start-battle-btn" @click="startBattle" v-if="selectedBeasts.length > 0">
            <text>⚔️ 开始战斗</text>
          </view>
          <view class="select-tip" v-else>选择灵兽开始对战</view>
        </view>
      </view>
    </view>

    <view class="battle-arena">
      <view class="effects-layer">
        <view v-if="showHitEffect" class="hit-effect" :style="{ left: hitEffectLeft + 'px', top: hitEffectTop + 'px' }">
          <view class="hit-flash"></view>
          <view class="hit-sparks"></view>
        </view>
      </view>

      <view class="enemy-area">
        <view class="enemy-beasts-row">
          <view v-for="(item, index) in enemyBeastsInBattle" :key="item.uid"
                class="enemy-beast-avatar"
                :class="{ dead: item.currentHp <= 0, 'enemy-attacking': enemyAttackingIndex === index }">
            <view class="avatar-icon">{{ item.icon }}</view>
            <view v-if="item.currentHp <= 0" class="dead-overlay">💀</view>
          </view>
        </view>
      </view>

      <view class="battle-info">
        <view class="vs-text">VS</view>
        <view class="round-info">回合 {{ currentRound }}</view>
        <view class="action-log">
          <view v-for="(item, index) in battleLog" :key="index" class="log-item" style="animation: logFadeIn 0.3s ease-out;">
            <text>{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="player-area">
        <view class="player-beasts-row">
          <view v-for="(item, index) in playerBeastsInBattle" :key="item.uid"
                class="player-beast-avatar"
                :class="{ dead: item.currentHp <= 0, attacking: attackingIndex === index }">
            <view class="avatar-icon">{{ item.icon }}</view>
            <view v-if="item.currentHp <= 0" class="dead-overlay">💀</view>
          </view>
        </view>
      </view>
    </view>

    <view class="weapon-panel">
      <view class="weapon-info">
        <view class="weapon-icon">{{ currentWeapon.icon }}</view>
        <view class="weapon-details">
          <text class="weapon-name">{{ currentWeapon.name }}</text>
          <text class="weapon-damage">伤害: {{ currentWeapon.damage }}</text>
        </view>
      </view>
      <view class="auto-attack-btn" @click="startAutoBattle" v-if="!isAutoBattling && !battleEnd">
        <text class="auto-btn-text">⚔️ 开始战斗</text>
      </view>
      <view class="battle-speed">
        <text class="speed-label">速度:</text>
        <view class="speed-controls">
          <view class="speed-btn" :class="{ active: battleSpeed === 0.5 }" @click="setSpeed(0.5)">0.5x</view>
          <view class="speed-btn" :class="{ active: battleSpeed === 1 }" @click="setSpeed(1)">1x</view>
          <view class="speed-btn" :class="{ active: battleSpeed === 1.5 }" @click="setSpeed(1.5)">1.5x</view>
          <view class="speed-btn" :class="{ active: battleSpeed === 2 }" @click="setSpeed(2)">2x</view>
        </view>
      </view>

      <view v-if="battleEnd" class="battle-end-panel">
        <view class="end-result">
          <text class="end-icon">{{ isWin ? '🏆' : '💀' }}</text>
          <text class="end-text">{{ isWin ? '对战胜利！' : '对战失败' }}</text>
          <text class="end-exp" v-if="isWin">获得 {{ expReward }} 经验值</text>
        </view>
        <view class="battle-action-btn" @click="restartBattle">
          <text>⚔️ 继续战斗</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'
import { beastTypes } from '../../data/beasts.js'

const weapons = [
  { id: 1, name: '长剑', icon: '⚔️', damage: 15, type: 'slash' },
  { id: 2, name: '巨锤', icon: '🔨', damage: 25, type: 'crush' },
  { id: 3, name: '法杖', icon: '🪄', damage: 20, type: 'magic' },
  { id: 4, name: '弓箭', icon: '🏹', damage: 18, type: 'pierce' },
  { id: 5, name: '匕首', icon: '🗡️', damage: 12, type: 'quick' },
]

export default {
  data() {
    return {
      playerBeasts: [],
      selectedBeasts: [],
      showBeastSelect: true,
      currentRound: 1,
      battleLog: [],
      battleEnd: false,
      isWin: false,
      expReward: 0,
      showHitEffect: false,
      hitEffectLeft: 0,
      hitEffectTop: 0,
      currentWeapon: weapons[0],
      weapons,
      isAutoBattling: false,
      battleSpeed: 1,
      bonds: [],
      bondBonus: { attack: 0, defense: 0 },
      bondPreview: [],
      playerBeastsWithSelected: [],
      attackingIndex: -1,
      enemyAttackingIndex: -1,
      playerBeastsInBattle: [],
      enemyBeastsInBattle: [],
      currentAttackerIndex: 0,
      currentDefenderIndex: 0,
    }
  },
  onLoad() {
    this.initBattle()
  },
  onUnload() {
    this.isAutoBattling = false
  },
  methods: {
    initBattle() {
      const beasts = useGameStore().beasts || []
      if (beasts.length === 0) {
        uni.showToast({ title: '请先抓捕灵兽', icon: 'none' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/capture/capture' })
        }, 1500)
        return
      }
      this.playerBeasts = beasts
      this.playerBeastsWithSelected = beasts.map((beast, index) => ({
        ...beast,
        isSelected: false,
        originalIndex: index,
      }))
      this.selectedBeasts = []
      this.bondPreview = []
      this.showBeastSelect = true
      this.battleEnd = false
      this.isWin = false
      this.isAutoBattling = false
    },

    selectBattleBeast(index) {
      const selectedBeast = this.playerBeasts[index]
      const newSelectedBeasts = [...this.selectedBeasts]
      const existingIndex = newSelectedBeasts.findIndex((b) => b.uid === selectedBeast.uid)
      const isCurrentlySelected = existingIndex >= 0

      if (isCurrentlySelected) {
        newSelectedBeasts.splice(existingIndex, 1)
      } else if (newSelectedBeasts.length < 3) {
        newSelectedBeasts.push({ ...selectedBeast })
      } else {
        uni.showToast({ title: '最多选择3个灵兽', icon: 'none' })
        return
      }

      const newList = [...this.playerBeastsWithSelected]
      newList[index] = { ...newList[index], isSelected: !isCurrentlySelected }

      this.selectedBeasts = newSelectedBeasts
      this.playerBeastsWithSelected = newList
      this.bondPreview = this.calculateBondPreview(newSelectedBeasts)
    },

    calculateBondPreview(beasts) {
      if (beasts.length < 2) return []
      const result = this.calculateBonds(beasts)
      const preview = []
      if (result.bonus.attack > 0) preview.push(`⚔️ 攻击力 +${result.bonus.attack * 100}%`)
      if (result.bonus.defense > 0) preview.push(`🛡️ 防御力 +${result.bonus.defense * 100}%`)
      return preview
    },

    startBattle() {
      const selectedBeasts = this.selectedBeasts
      if (selectedBeasts.length === 0) {
        uni.showToast({ title: '请选择灵兽', icon: 'none' })
        return
      }
      const bondResult = this.calculateBonds(selectedBeasts)
      const playerBeastsInBattle = selectedBeasts.map((beast) => {
        const newBeast = { ...beast, currentHp: beast.maxHp }
        if (bondResult.bonus.attack > 0 || bondResult.bonus.defense > 0) {
          newBeast.stats = {
            ...newBeast.stats,
            attack: Math.floor(newBeast.stats.attack * (1 + bondResult.bonus.attack)),
            defense: Math.floor(newBeast.stats.defense * (1 + bondResult.bonus.defense)),
          }
        }
        return newBeast
      })

      const enemyBeastsInBattle = []
      for (let i = 0; i < 3; i++) {
        const enemy = this.generateEnemy()
        enemy.uid = 'enemy_' + Date.now() + '_' + i
        enemyBeastsInBattle.push(enemy)
      }

      const battleLog = [`${playerBeastsInBattle.map((b) => b.name).join('、')} VS ${enemyBeastsInBattle.map((b) => b.name).join('、')}！战斗开始！`]
      if (bondResult.bonds.length > 0) {
        battleLog.push(`✨ 激活羁绊：${bondResult.bonds.join('、')}`)
        if (bondResult.bonus.attack > 0) battleLog.push(`⚔️ 攻击力提升 ${bondResult.bonus.attack * 100}%`)
        if (bondResult.bonus.defense > 0) battleLog.push(`🛡️ 防御力提升 ${bondResult.bonus.defense * 100}%`)
      }

      this.playerBeastsInBattle = playerBeastsInBattle
      this.currentAttackerIndex = 0
      this.currentDefenderIndex = 0
      this.enemyBeastsInBattle = enemyBeastsInBattle
      this.showBeastSelect = false
      this.currentRound = 1
      this.battleLog = battleLog
      this.battleEnd = false
      this.isWin = false
      this.isAutoBattling = true
      this.bonds = bondResult.bonds
      this.bondBonus = bondResult.bonus

      setTimeout(() => this.playerAttack(), 1000)
    },

    removeSelectedBeast(uid) {
      this.selectedBeasts = this.selectedBeasts.filter((b) => b.uid !== uid)
      this.playerBeastsWithSelected = this.playerBeastsWithSelected.map((beast) => {
        if (beast.uid === uid) return { ...beast, isSelected: false }
        return beast
      })
      this.bondPreview = this.calculateBondPreview(this.selectedBeasts)
    },

    calculateBonds(beasts) {
      const elementCounts = {}
      const bonds = []
      const bonus = { attack: 0, defense: 0 }
      beasts.forEach((beast) => {
        const element = beast.element || 'unknown'
        elementCounts[element] = (elementCounts[element] || 0) + 1
      })
      const elementNames = { gold: '金', wood: '木', water: '水', fire: '火', earth: '土' }
      Object.keys(elementCounts).forEach((element) => {
        const count = elementCounts[element]
        const elementName = elementNames[element] || element
        if (count >= 2) {
          bonds.push(`${elementName}属性羁绊`)
          bonus.attack += 0.1
          if (count >= 3) {
            bonds.push(`${elementName}属性共鸣`)
            bonus.attack += 0.1
            bonus.defense += 0.1
          }
        }
      })
      return { bonds, bonus }
    },

    generateEnemy() {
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
          speed: baseBeast.baseStats.speed + level * 1,
        },
      }
    },

    calculateDamage(attacker, defender) {
      const baseDamage = attacker.stats.attack + this.currentWeapon.damage
      const defense = defender.stats.defense
      return Math.max(1, baseDamage - defense * 0.5 + Math.floor(Math.random() * 10))
    },

    playerAttack() {
      if (this.battleEnd || !this.isAutoBattling) return
      const playerBeasts = this.playerBeastsInBattle
      const enemyBeasts = this.enemyBeastsInBattle
      const currentDefenderIndex = this.currentDefenderIndex

      let attackerIndex = -1
      for (let i = 0; i < playerBeasts.length; i++) {
        if (playerBeasts[i].currentHp > 0) { attackerIndex = i; break }
      }
      if (attackerIndex === -1) { this.endBattle(false); return }

      if (currentDefenderIndex >= enemyBeasts.length || enemyBeasts[currentDefenderIndex].currentHp <= 0) {
        let nextDefenderIndex = -1
        for (let i = currentDefenderIndex + 1; i < enemyBeasts.length; i++) {
          if (enemyBeasts[i].currentHp > 0) { nextDefenderIndex = i; break }
        }
        if (nextDefenderIndex === -1) { this.endBattle(true); return }
        this.currentDefenderIndex = nextDefenderIndex
        setTimeout(() => this.playerAttack(), 300)
        return
      }

      const currentBeast = playerBeasts[attackerIndex]
      const targetEnemy = enemyBeasts[currentDefenderIndex]
      const damage = this.calculateDamage(currentBeast, targetEnemy)
      const newEnemyHp = Math.max(0, targetEnemy.currentHp - damage)
      const log = `${currentBeast.name} 攻击 ${targetEnemy.name}，造成 ${damage} 点伤害！`

      const newEnemyBeasts = [...enemyBeasts]
      newEnemyBeasts[currentDefenderIndex] = { ...newEnemyBeasts[currentDefenderIndex], currentHp: newEnemyHp }
      this.enemyBeastsInBattle = newEnemyBeasts
      this.battleLog = [...this.battleLog, log]
      this.attackingIndex = attackerIndex

      setTimeout(() => { this.attackingIndex = -1 }, 500)

      if (newEnemyHp <= 0) {
        this.battleLog = [...this.battleLog, `${targetEnemy.name} 被击败！`]
        const allEnemiesDead = newEnemyBeasts.every((b) => b.currentHp <= 0)
        if (allEnemiesDead) { this.endBattle(true); return }
        setTimeout(() => this.playerAttack(), 600)
      } else {
        setTimeout(() => this.enemyAttack(), 600)
      }
    },

    enemyAttack() {
      if (this.battleEnd || !this.isAutoBattling) return
      const playerBeasts = this.playerBeastsInBattle
      const enemyBeasts = this.enemyBeastsInBattle
      const currentDefenderIndex = this.currentDefenderIndex

      if (currentDefenderIndex >= enemyBeasts.length || enemyBeasts[currentDefenderIndex].currentHp <= 0) {
        let nextDefenderIndex = -1
        for (let i = currentDefenderIndex + 1; i < enemyBeasts.length; i++) {
          if (enemyBeasts[i].currentHp > 0) { nextDefenderIndex = i; break }
        }
        if (nextDefenderIndex === -1) { this.endBattle(true); return }
        this.currentDefenderIndex = nextDefenderIndex
        setTimeout(() => this.enemyAttack(), 300)
        return
      }

      const currentEnemy = enemyBeasts[currentDefenderIndex]
      let targetIndex = -1
      for (let i = 0; i < playerBeasts.length; i++) {
        if (playerBeasts[i].currentHp > 0) { targetIndex = i; break }
      }
      if (targetIndex === -1) { this.endBattle(false); return }

      const targetBeast = playerBeasts[targetIndex]
      const damage = this.calculateDamage(currentEnemy, targetBeast)
      const newTargetHp = Math.max(0, targetBeast.currentHp - damage)
      const log = `${currentEnemy.name} 攻击 ${targetBeast.name}，造成 ${damage} 点伤害！`

      const newPlayerBeasts = [...playerBeasts]
      newPlayerBeasts[targetIndex] = { ...newPlayerBeasts[targetIndex], currentHp: newTargetHp }
      this.playerBeastsInBattle = newPlayerBeasts
      this.battleLog = [...this.battleLog, log]
      this.enemyAttackingIndex = currentDefenderIndex

      setTimeout(() => { this.enemyAttackingIndex = -1 }, 500)

      if (newTargetHp <= 0) {
        this.battleLog = [...this.battleLog, `${targetBeast.name} 被击败！`]
        const allDead = newPlayerBeasts.every((b) => b.currentHp <= 0)
        if (allDead) { this.endBattle(false); return }
        setTimeout(() => this.playerAttack(), 600)
      } else {
        setTimeout(() => this.playerAttack(), 600)
      }
    },

    startAutoBattle() {
      if (this.battleEnd) return
      this.isAutoBattling = true
      const battleLoop = () => {
        if (!this.isAutoBattling || this.battleEnd) return
        this.playerAttack()
        setTimeout(() => battleLoop(), 2000 / this.battleSpeed)
      }
      setTimeout(() => battleLoop(), 500)
    },

    setSpeed(speed) {
      this.battleSpeed = speed
    },

    endBattle(win) {
      const game = useGameStore()
      let expReward = 0
      if (win && this.enemyBeastsInBattle && this.enemyBeastsInBattle.length > 0) {
        expReward = this.enemyBeastsInBattle.reduce((sum, b) => sum + b.level * 20 + 10, 0)
      }
      this.battleEnd = true
      this.isWin = win
      this.expReward = expReward
      this.isAutoBattling = false

      if (win) {
        if (game.userInfo) {
          game.updateExp(expReward)
        }
        const playerBeasts = this.playerBeastsInBattle
        playerBeasts.forEach((beast) => {
          const beastIndex = game.beasts.findIndex((b) => b.uid === beast.uid)
          if (beastIndex !== -1) {
            const expPerBeast = Math.floor(expReward / playerBeasts.length)
            game.beasts[beastIndex].exp += expPerBeast
            const expNeeded = game.beasts[beastIndex].level * 50
            if (game.beasts[beastIndex].exp >= expNeeded) {
              game.beasts[beastIndex].level++
              game.beasts[beastIndex].exp -= expNeeded
              game.beasts[beastIndex].maxHp += 10
              game.beasts[beastIndex].stats.attack += 3
              game.beasts[beastIndex].stats.defense += 2
            }
          }
        })
        game.saveBeastsData()
        uni.showToast({ title: `获得 ${expReward} 经验！`, icon: 'success', duration: 2000 })
      }
    },

    restartBattle() {
      this.initBattle()
    },

    goBack() {
      uni.switchTab({ url: '/pages/index/index' })
    },

    getSkillIcon(index) {
      const icons = ['⚔️', '🛡️', '💚']
      return icons[index] || '✨'
    },
  },
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.beast-select-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 1000;
  padding: 40rpx;
}

.beast-select-modal {
  height: 100%;
  width: 100%;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-radius: 24rpx;
  padding: 40rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
}

.select-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #fff;
  text-align: center;
  display: block;
  margin-bottom: 30rpx;
}

.beast-select-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  flex: 1;
  overflow-y: auto;
}

.select-beast-card {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 25rpx;
  border: 2rpx solid transparent;
}

.select-beast-card:active {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
}

.select-beast-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 20rpx;
}

.select-beast-info {
  flex: 1;
}

.select-beast-name {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
}

.select-beast-lvl {
  color: #ffd700;
  font-size: 26rpx;
  margin-top: 5rpx;
  display: block;
}

.select-hp-bar {
  height: 12rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6rpx;
  margin-top: 10rpx;
  overflow: hidden;
}

.select-hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #38ef7d, #11998e);
  border-radius: 6rpx;
}

.select-hp-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 22rpx;
  margin-top: 5rpx;
  display: block;
}

.select-beast-element {
  font-size: 26rpx;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
}

.select-beast-element[data-element="gold"] { color: #ffd700; background: rgba(255, 215, 0, 0.2); }
.select-beast-element[data-element="wood"] { color: #43e97b; background: rgba(67, 233, 123, 0.2); }
.select-beast-element[data-element="water"] { color: #4facfe; background: rgba(79, 172, 254, 0.2); }
.select-beast-element[data-element="fire"] { color: #ff6b6b; background: rgba(255, 107, 107, 0.2); }
.select-beast-element[data-element="earth"] { color: #a8906b; background: rgba(168, 144, 107, 0.2); }

.select-tip {
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 26rpx;
  margin-top: 20rpx;
}

.select-subtitle {
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  display: block;
  margin-bottom: 30rpx;
}

.selected-beasts {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.selected-title {
  color: #ffd700;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 15rpx;
}

.selected-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.selected-item {
  display: flex;
  align-items: center;
  padding: 15rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
}

.selected-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  margin-right: 15rpx;
}

.selected-info {
  flex: 1;
}

.selected-name {
  color: #fff;
  font-size: 28rpx;
  display: block;
}

.selected-element {
  color: rgba(255, 255, 255, 0.7);
  font-size: 22rpx;
  display: block;
}

.selected-remove {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
}

.bond-preview {
  margin-top: 15rpx;
  padding: 15rpx;
  background: rgba(255, 215, 0, 0.1);
  border-radius: 12rpx;
  border: 1rpx solid rgba(255, 215, 0, 0.3);
}

.bond-title {
  color: #ffd700;
  font-size: 26rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 10rpx;
}

.bond-info {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.bond-item {
  color: #ffd700;
  font-size: 24rpx;
  padding: 5rpx 15rpx;
  background: rgba(255, 215, 0, 0.2);
  border-radius: 20rpx;
}

.select-beast-card.selected {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.15);
}

.selected-mark {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: #43e97b;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: bold;
}

.select-actions {
  padding-top: 20rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.start-battle-btn {
  background: linear-gradient(135deg, #ff6b6b, #feca57);
  padding: 25rpx;
  border-radius: 16rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.start-battle-btn:active {
  opacity: 0.8;
}

.effects-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 100;
}

.hit-effect {
  position: absolute;
  z-index: 101;
}

.hit-flash {
  width: 100rpx;
  height: 100rpx;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0) 70%);
  border-radius: 50%;
  animation: hitFlash 0.3s ease-out;
}

.hit-sparks {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 80rpx;
  height: 80rpx;
  animation: sparksExplode 0.4s ease-out;
}

.battle-arena {
  padding: 20rpx;
  position: relative;
  z-index: 1;
}

.enemy-area {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 30rpx;
}

.player-area {
  display: flex;
  justify-content: flex-start;
}

.battle-info {
  text-align: center;
  padding: 20rpx 0;
}

.vs-text {
  font-size: 48rpx;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 0 0 20rpx rgba(255, 215, 0, 0.5);
}

.round-info {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  margin-top: 10rpx;
}

.action-log {
  margin-top: 15rpx;
  max-height: 120rpx;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.log-item {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
  margin-bottom: 8rpx;
  text-align: center;
}

.battle-end-panel {
  margin-top: 20rpx;
  padding: 20rpx;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 16rpx;
  text-align: center;
}

.end-result {
  margin-bottom: 20rpx;
}

.end-icon {
  font-size: 60rpx;
  display: block;
  margin-bottom: 10rpx;
}

.end-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 8rpx;
}

.end-exp {
  color: #ffd700;
  font-size: 26rpx;
}

.battle-action-btn {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
  border-radius: 50rpx;
  padding: 25rpx 60rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  box-shadow: 0 4rpx 15rpx rgba(67, 233, 123, 0.4);
  margin: 20rpx auto;
  width: 80%;
}

@keyframes hitFlash {
  0% { opacity: 1; transform: scale(0.5); }
  100% { opacity: 0; transform: scale(2); }
}

@keyframes sparksExplode {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(2); }
}

@keyframes logFadeIn {
  0% { opacity: 0; transform: translateY(10rpx); }
  100% { opacity: 0.8; transform: translateY(0); }
}

.weapon-panel {
  padding: 30rpx;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 20rpx;
  margin-top: 20rpx;
  min-height: 200rpx;
}

.weapon-info {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.5), rgba(118, 75, 162, 0.5));
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.player-beasts-row {
  display: flex;
  justify-content: space-between;
  gap: 30rpx;
  flex-wrap: nowrap;
  padding: 0 40rpx;
}

.player-beast-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 0 20rpx rgba(102, 126, 234, 0.5);
}

.player-beast-avatar.dead {
  opacity: 0.4;
  filter: grayscale(1);
  box-shadow: none;
}

.avatar-icon {
  font-size: 50rpx;
}

.dead-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 35rpx;
}

.player-beast-avatar.attacking {
  animation: playerAttack 0.6s ease-out forwards;
  transform-origin: center bottom;
}

@keyframes playerAttack {
  0% { transform: scale(1) translateY(0); }
  20% { transform: scale(1.15) translateY(-20rpx); }
  40% { transform: scale(1.25) translateY(-60rpx); }
  60% { transform: scale(1.15) translateY(-40rpx); }
  80% { transform: scale(1.05) translateY(-10rpx); }
  100% { transform: scale(1) translateY(0); }
}

.enemy-beasts-row {
  display: flex;
  justify-content: space-between;
  gap: 30rpx;
  flex-wrap: nowrap;
  padding: 0 40rpx;
}

.enemy-beast-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 0 20rpx rgba(255, 107, 107, 0.5);
}

.enemy-beast-avatar.dead {
  opacity: 0.4;
  filter: grayscale(1);
  box-shadow: none;
}

.enemy-beast-avatar.enemy-attacking {
  animation: enemyAttack 0.5s ease-out;
}

@keyframes enemyAttack {
  0% { transform: translateY(0); }
  30% { transform: translateY(30rpx) scale(1.1); }
  50% { transform: translateY(50rpx) scale(1.2); }
  70% { transform: translateY(30rpx) scale(1.1); }
  100% { transform: translateY(0) scale(1); }
}

.weapon-icon {
  font-size: 60rpx;
  margin-right: 20rpx;
}

.weapon-details {
  flex: 1;
}

.weapon-name {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
  display: block;
}

.weapon-damage {
  font-size: 24rpx;
  color: #ffd700;
  display: block;
  margin-top: 5rpx;
}

.auto-attack-btn {
  background: linear-gradient(135deg, #2ed573, #11998e);
  border-radius: 16rpx;
  padding: 25rpx;
  text-align: center;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 30rpx rgba(46, 213, 115, 0.4);
}

.auto-attack-btn:active {
  transform: scale(0.98);
}

.auto-btn-text {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
}

.battle-speed {
  display: flex;
  align-items: center;
  justify-content: center;
}

.speed-label {
  font-size: 28rpx;
  color: #fff;
  margin-right: 20rpx;
}

.speed-controls {
  display: flex;
  gap: 15rpx;
}

.speed-btn {
  padding: 12rpx 24rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10rpx;
  font-size: 26rpx;
  color: #fff;
}

.speed-btn.active {
  background: #3498db;
  color: #fff;
}

.speed-btn:active {
  background: #2980b9;
}
</style>
