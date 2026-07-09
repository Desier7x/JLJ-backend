<template>
  <view class="container">
    <view v-if="selectedBeast" class="beast-detail">
      <view class="beast-header">
        <view class="beast-avatar-container">
          <image class="beast-avatar-image" :src="selectedBeast.imageUrl || selectedBeast.gifUrl || ''" mode="aspectFit"></image>
          <view class="beast-avatar-fallback" :class="{ hidden: hasImage }">{{ selectedBeast.icon }}</view>
          <view class="avatar-glow"></view>
          <view class="avatar-particles"></view>
          <view class="equipped-weapon-display" :class="{ 'weapon-appear': showWeaponAnim }">
            <text class="equipped-weapon-icon">{{ currentWeapon.icon }}</text>
          </view>
        </view>
        <view class="beast-title">
          <text class="beast-name">{{ selectedBeast.name }}</text>
          <text class="beast-rarity">{{ getRarityText(selectedBeast.rarity) }}</text>
        </view>
      </view>

      <view class="beast-info">
        <view class="info-row">
          <text class="info-label">属性</text>
          <text class="info-value" :class="'element-' + selectedBeast.element">{{ selectedBeast.displayElement }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">等级</text>
          <text class="info-value">Lv.{{ selectedBeast.level }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">资质</text>
          <text class="info-value" :style="{ color: qualityInfo.color }">{{ qualityInfo.name }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">状态</text>
          <text class="info-value" :style="{ color: evolutionState.color }">{{ evolutionState.name }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">描述</text>
          <text class="info-value">{{ selectedBeast.description }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">捕获地点</text>
          <text class="info-value">{{ selectedBeast.captureLocation }}</text>
        </view>
      </view>

      <view class="stats-section">
        <text class="section-title">基础属性</text>
        <view class="stats-grid">
          <view class="stat-item">
            <text class="stat-icon">❤️</text>
            <text class="stat-name">生命</text>
            <text class="stat-value">{{ selectedBeast.stats.hp }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-icon">⚔️</text>
            <text class="stat-name">攻击</text>
            <text class="stat-value">{{ selectedBeast.stats.attack }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-icon">🛡️</text>
            <text class="stat-name">防御</text>
            <text class="stat-value">{{ selectedBeast.stats.defense }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-icon">⚡</text>
            <text class="stat-name">速度</text>
            <text class="stat-value">{{ selectedBeast.stats.speed }}</text>
          </view>
        </view>
      </view>

      <view class="talents-section">
        <text class="section-title">天赋技能</text>
        <view class="talents-list">
          <view v-for="item in talents" :key="item.id" class="talent-item" :class="item.unlocked ? 'unlocked' : 'locked'">
            <view class="talent-icon">
              <text>{{ item.unlocked ? '✨' : '🔒' }}</text>
            </view>
            <view class="talent-info">
              <text class="talent-name">{{ item.name }}</text>
              <text class="talent-desc">{{ item.description }}</text>
              <text class="talent-unlock">{{ item.unlocked ? '✓ 已解锁' : '🔒 需更高资质' }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="weapon-section">
        <text class="section-title">武器装备</text>
        <view class="current-weapon">
          <text class="weapon-label">当前装备:</text>
          <view class="equipped-weapon">
            <text class="weapon-icon-large">{{ currentWeapon.icon }}</text>
            <text class="weapon-name">{{ currentWeapon.name }}</text>
          </view>
        </view>
        <view class="weapons-list">
          <view v-for="item in weapons" :key="item.id" class="weapon-card" :class="{ equipped: currentWeapon.id === item.id }" @click="equipWeapon(item)">
            <text class="weapon-icon">{{ item.icon }}</text>
            <view class="weapon-info">
              <text class="weapon-name">{{ item.name }}</text>
              <text class="weapon-damage">伤害: {{ item.damage }}</text>
            </view>
            <view v-if="currentWeapon.id === item.id" class="equipped-badge">已装备</view>
          </view>
        </view>
      </view>

      <view class="action-buttons">
        <view class="action-btn release-btn" @click="releaseBeast">
          <text class="btn-icon">🗑️</text>
          <text class="btn-text">放生灵兽</text>
        </view>
      </view>
    </view>

    <view v-else class="collection-view">
      <view class="collection-header">
        <text class="title">📚 灵兽图鉴</text>
        <text class="subtitle">已收集 {{ collectedCount }}/{{ totalCount }}</text>
      </view>

      <view class="beast-collection">
        <view v-for="item in allBeasts" :key="item.id" class="collection-item">
          <view class="beast-icon-small" :style="{ background: item.collected ? getRarityBg(item.rarity) : '#333' }">
            {{ item.collected ? item.icon : '❓' }}
          </view>
          <text class="beast-name-sm">{{ item.collected ? item.name : '???' }}</text>
          <text class="beast-rarity-sm">{{ item.collected ? getRarityText(item.rarity) : '未知' }}</text>
        </view>
      </view>
    </view>

    <view class="bottom-btn" @click="goBack">
      <text class="btn-text">返回</text>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'
import { beastTypes, qualityTypes, evolutionStates, beastTalents } from '../../data/beasts.js'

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
      selectedBeast: null,
      allBeasts: [],
      collectedCount: 0,
      totalCount: beastTypes.length,
      weapons,
      currentWeapon: weapons[0],
      hasImage: false,
      showWeaponAnim: false,
      talents: [],
      qualityInfo: null,
      evolutionState: null,
    }
  },
  onLoad() {
    const currentBeast = useGameStore().currentBeast
    if (currentBeast) {
      const beastWeapon = currentBeast.equippedWeapon || weapons[0]
      const allTalents = beastTalents[currentBeast.id] || []
      const quality = currentBeast.quality || 'normal'
      let talentCount = 1
      if (quality === 'elite') {
        talentCount = 2
      } else if (quality === 'legendary') {
        talentCount = 4
      }
      const talents = allTalents.map((talent, index) => ({ ...talent, unlocked: index < talentCount }))
      this.selectedBeast = currentBeast
      this.currentWeapon = beastWeapon
      this.talents = talents
      this.qualityInfo = qualityTypes[quality] || qualityTypes.normal
      this.evolutionState = this.getEvolutionState(currentBeast.level)
      if (currentBeast.imageUrl) {
        this.preloadImage(currentBeast.imageUrl)
      }
    } else {
      this.loadCollection()
    }
  },
  methods: {
    getEvolutionState(level) {
      if (level >= 31) return evolutionStates.awakened
      if (level >= 11) return evolutionStates.mature
      return evolutionStates.baby
    },

    preloadImage(url) {
      if (!url) return
      this.hasImage = false
      uni.getImageInfo({
        src: url,
        success: () => { this.hasImage = true },
        fail: () => { this.hasImage = false },
      })
    },

    loadCollection() {
      const userBeasts = useGameStore().beasts || []
      const collectedIds = new Set(userBeasts.map((b) => b.id))
      const allBeasts = beastTypes.map((beast) => ({ ...beast, collected: collectedIds.has(beast.id) }))
      this.allBeasts = allBeasts
      this.collectedCount = allBeasts.filter((b) => b.collected).length
    },

    getRarityText(rarity) {
      switch (rarity) {
        case 'common': return '普通'
        case 'rare': return '稀有'
        case 'legendary': return '传说'
        default: return '未知'
      }
    },

    getRarityBg(rarity) {
      switch (rarity) {
        case 'common': return 'linear-gradient(135deg, #95a5a6, #bdc3c7)'
        case 'rare': return 'linear-gradient(135deg, #3498db, #2980b9)'
        case 'legendary': return 'linear-gradient(135deg, #f1c40f, #e67e22)'
        default: return 'linear-gradient(135deg, #95a5a6, #bdc3c7)'
      }
    },

    equipWeapon(weapon) {
      const game = useGameStore()
      this.showWeaponAnim = true
      setTimeout(() => {
        this.currentWeapon = weapon
        this.showWeaponAnim = false
      }, 500)
      const beasts = game.beasts
      const beastIndex = beasts.findIndex((b) => b.uid === this.selectedBeast.uid)
      if (beastIndex !== -1) {
        beasts[beastIndex].equippedWeapon = weapon
        game.currentBeast = beasts[beastIndex]
        game.saveBeastsData()
      }
      uni.showToast({ title: `装备 ${weapon.name}`, icon: 'success' })
    },

    releaseBeast() {
      uni.showModal({
        title: '确认放生',
        content: `确定要放生 ${this.selectedBeast.name} 吗？放生后将无法恢复。`,
        confirmColor: '#ff6b6b',
        success: (res) => {
          if (res.confirm) {
            const game = useGameStore()
            const beasts = game.beasts
            const beastIndex = beasts.findIndex((b) => b.uid === this.selectedBeast.uid)
            if (beastIndex !== -1) {
              const releasedBeast = beasts.splice(beastIndex, 1)[0]
              game.saveBeastsData()
              uni.showToast({ title: `${releasedBeast.name} 已放生`, icon: 'none' })
              setTimeout(() => {
                uni.switchTab({ url: '/pages/index/index' })
              }, 1500)
            }
          }
        },
      })
    },

    goBack() {
      uni.switchTab({ url: '/pages/index/index' })
    },
  },
}
</script>

<style scoped>
.beast-detail {
  padding: 20rpx;
}

.beast-header {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 20rpx;
}

.beast-avatar-container {
  position: relative;
  width: 150rpx;
  height: 150rpx;
  margin-right: 30rpx;
}

.beast-avatar-image {
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  animation: beastBounce 2s ease-in-out infinite;
}

.beast-avatar-fallback {
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb, #f5576c);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 72rpx;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  animation: beastBounce 2s ease-in-out infinite;
  transition: opacity 0.3s;
}

.beast-avatar-fallback.hidden {
  opacity: 0;
}

.avatar-glow {
  position: absolute;
  top: -10rpx;
  left: -10rpx;
  width: 170rpx;
  height: 170rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(240, 147, 251, 0.5), rgba(245, 87, 108, 0.5));
  filter: blur(20rpx);
  animation: glowPulse 2s ease-in-out infinite;
  z-index: 0;
}

.avatar-particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  overflow: hidden;
  z-index: 3;
  pointer-events: none;
}

.avatar-particles::before,
.avatar-particles::after {
  content: '✨';
  position: absolute;
  font-size: 20rpx;
  animation: sparkle 3s ease-in-out infinite;
}

.avatar-particles::before {
  top: 10rpx;
  right: 20rpx;
  animation-delay: 0s;
}

.avatar-particles::after {
  bottom: 20rpx;
  left: 15rpx;
  animation-delay: 1.5s;
}

@keyframes beastBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-8rpx) scale(1.05); }
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.6; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.1); }
}

@keyframes sparkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 1; transform: scale(1.2); }
}

.equipped-weapon-display {
  position: absolute;
  bottom: -10rpx;
  right: -10rpx;
  width: 70rpx;
  height: 70rpx;
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.3);
  z-index: 10;
  opacity: 1;
  transform: scale(1);
  transition: all 0.3s ease;
}

.equipped-weapon-display.weapon-appear {
  animation: weaponEquip 0.5s ease-out;
}

.equipped-weapon-icon {
  font-size: 36rpx;
}

@keyframes weaponEquip {
  0% { opacity: 0; transform: scale(0.3) rotate(-180deg); }
  50% { opacity: 1; transform: scale(1.3) rotate(10deg); }
  70% { transform: scale(0.9) rotate(-5deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}

.beast-title {
  flex: 1;
}

.beast-name {
  color: #fff;
  font-size: 44rpx;
  font-weight: bold;
  display: block;
}

.beast-rarity {
  color: #ffd700;
  font-size: 28rpx;
  margin-top: 10rpx;
  display: block;
}

.beast-info {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx 0;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
}

.info-value {
  color: #fff;
  font-size: 28rpx;
}

.element-wind { color: #87ceeb; }
.element-water { color: #4169e1; }
.element-fire { color: #ff6347; }
.element-grass { color: #32cd32; }
.element-dark { color: #9932cc; }
.element-earth { color: #cd853f; }

.stats-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.section-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.stat-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 20rpx;
  text-align: center;
}

.stat-icon {
  font-size: 36rpx;
  display: block;
  margin-bottom: 10rpx;
}

.stat-name {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  display: block;
  margin-bottom: 5rpx;
}

.stat-value {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.talents-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.talents-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.talent-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.05);
  opacity: 0.6;
}

.talent-item.unlocked {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 165, 0, 0.1));
  opacity: 1;
}

.talent-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  font-size: 28rpx;
}

.talent-item.unlocked .talent-icon {
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
}

.talent-info {
  flex: 1;
}

.talent-name {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 5rpx;
}

.talent-desc {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  display: block;
  margin-bottom: 5rpx;
}

.talent-unlock {
  color: rgba(255, 255, 255, 0.5);
  font-size: 22rpx;
}

.talent-item.locked .talent-name,
.talent-item.locked .talent-desc {
  color: rgba(255, 255, 255, 0.4);
}

.weapon-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.current-weapon {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
}

.weapon-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 26rpx;
  margin-right: 15rpx;
}

.equipped-weapon {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 107, 107, 0.2));
  padding: 15rpx 25rpx;
  border-radius: 20rpx;
}

.weapon-icon-large {
  font-size: 40rpx;
  margin-right: 15rpx;
}

.weapons-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.weapon-card {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 20rpx;
  border: 2rpx solid transparent;
}

.weapon-card.equipped {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
}

.weapon-card:active {
  background: rgba(255, 255, 255, 0.2);
}

.weapon-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.weapon-info {
  flex: 1;
}

.weapon-info .weapon-name {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
}

.weapon-damage {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 5rpx;
  display: block;
}

.equipped-badge {
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  color: #fff;
  font-size: 22rpx;
  padding: 8rpx 16rpx;
  border-radius: 12rpx;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-bottom: 100rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 25rpx;
}

.action-btn.release-btn {
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.5), rgba(255, 107, 107, 0.3));
}

.btn-icon {
  font-size: 32rpx;
  margin-right: 10rpx;
}

.collection-view {
  padding: 20rpx;
}

.collection-header {
  margin-bottom: 30rpx;
}

.title {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
  display: block;
}

.subtitle {
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
  margin-top: 10rpx;
  display: block;
}

.beast-collection {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  margin-bottom: 80rpx;
}

.collection-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 20rpx;
  text-align: center;
}

.beast-icon-small {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin: 0 auto 15rpx;
}

.beast-name-sm {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
}

.beast-rarity-sm {
  color: rgba(255, 255, 255, 0.6);
  font-size: 22rpx;
  margin-top: 5rpx;
  display: block;
}

.bottom-btn {
  position: fixed;
  bottom: 30rpx;
  left: 30rpx;
  right: 30rpx;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50rpx;
  padding: 25rpx;
  text-align: center;
}

.btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}
</style>
