<template>
  <view class="container">
    <view class="profile-header">
      <view class="user-avatar">{{ userInfo.avatar || '🐉' }}</view>
      <view class="user-info">
        <text class="user-name">{{ userInfo.nickname || '驯兽师' }}</text>
        <text class="user-level">驯兽师 Lv.{{ userInfo.level || 1 }}</text>
      </view>
    </view>

    <view class="currency-card">
      <view class="currency-item">
        <view class="currency-icon">💴</view>
        <view class="currency-info">
          <text class="currency-name">银票</text>
          <text class="currency-value">{{ userInfo.silver || 0 }}</text>
        </view>
      </view>
      <view class="currency-divider"></view>
      <view class="currency-item">
        <view class="currency-icon">💎</view>
        <view class="currency-info">
          <text class="currency-name">灵珠</text>
          <text class="currency-value">{{ userInfo.pearls || 0 }}</text>
        </view>
      </view>
    </view>

    <view class="exp-section">
      <view class="exp-header">
        <text class="exp-label">经验值</text>
        <text class="exp-value">{{ userInfo.exp || 0 }} / {{ expNeeded }}</text>
      </view>
      <view class="exp-bar">
        <view class="exp-fill" :style="{ width: expPercent + '%' }"></view>
      </view>
      <text class="exp-tip">再获得 {{ expNeeded - (userInfo.exp || 0) }} 经验升级</text>
    </view>

    <view class="stats-card">
      <text class="card-title">📊 游戏统计</text>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-num">{{ beastCount }}</text>
          <text class="stat-label">拥有灵兽</text>
        </view>
        <view class="stat-item">
          <text class="stat-num">{{ battleCount }}</text>
          <text class="stat-label">对战次数</text>
        </view>
        <view class="stat-item">
          <text class="stat-num">{{ winCount }}</text>
          <text class="stat-label">胜利次数</text>
        </view>
        <view class="stat-item">
          <text class="stat-num">{{ winRate }}%</text>
          <text class="stat-label">胜率</text>
        </view>
      </view>
    </view>

    <view class="achievements-card">
      <text class="card-title">🏆 成就</text>
      <view class="achievements-list">
        <view v-for="item in achievements" :key="item.id" class="achievement-item">
          <view class="achievement-icon">{{ item.unlocked ? item.icon : '🔒' }}</view>
          <view class="achievement-info">
            <text class="achievement-name">{{ item.name }}</text>
            <text class="achievement-desc">{{ item.description }}</text>
          </view>
          <text class="achievement-status">{{ item.unlocked ? '已完成' : '未完成' }}</text>
        </view>
      </view>
    </view>

    <view class="beast-album-card" @click="openBeastAlbum">
      <text class="card-title">📚 灵兽谱</text>
      <view class="beast-album-preview">
        <view v-for="item in beastTypes.slice(0, 4)" :key="item.id"
              class="album-preview-item" :class="{ locked: !hasBeast(item.id) }">
          <text>{{ item.icon }}</text>
        </view>
        <view class="album-preview-more">
          <text>+{{ beastTypes.length - 4 }}</text>
        </view>
      </view>
      <text class="beast-album-hint">已收集 {{ collectedBeastCount }} / {{ beastTypes.length }} 种</text>
    </view>

    <view class="settings-card">
      <text class="card-title">⚙️ 设置</text>
      <view class="settings-list">
        <view class="setting-item" @click="clearData">
          <text class="setting-icon">🗑️</text>
          <text class="setting-name">清除数据</text>
          <text class="setting-arrow">›</text>
        </view>
        <view class="setting-item" @click="showAbout">
          <text class="setting-icon">ℹ️</text>
          <text class="setting-name">关于游戏</text>
          <text class="setting-arrow">›</text>
        </view>
      </view>
    </view>

    <view v-if="showBeastAlbum" class="album-overlay" @click="closeBeastAlbum">
      <view class="album-modal" @click.stop>
        <view class="album-header">
          <text class="album-title">📚 灵兽谱</text>
          <text class="album-close" @click="closeBeastAlbum">✕</text>
        </view>
        <view class="album-content">
          <view v-for="item in beastAlbum" :key="item.id"
                class="album-item" :class="{ 'not-owned': !item.owned }">
            <view class="album-item-icon">{{ item.icon }}</view>
            <view class="album-item-info">
              <text class="album-item-name">{{ item.name }}</text>
              <text class="album-item-element">{{ item.displayElement }}属性</text>
            </view>
            <view class="album-item-status">
              <text>{{ item.owned ? '✅' : '🔒' }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'
import { beastTypes } from '../../data/beasts.js'
import { getStorage, KEYS } from '../../utils/storage'

export default {
  data() {
    return {
      beastTypes,
      battleCount: 0,
      winCount: 0,
      winRate: 0,
      achievements: [
        { id: 1, name: '初出茅庐', description: '抓捕第一只灵兽', icon: '🌟', unlocked: false },
        { id: 2, name: '灵兽大师', description: '收集5种不同灵兽', icon: '🏅', unlocked: false },
        { id: 3, name: '常胜将军', description: '连续胜利10场', icon: '👑', unlocked: false },
        { id: 4, name: '传说猎人', description: '捕获传说级灵兽', icon: '🐉', unlocked: false },
      ],
      showBeastAlbum: false,
      beastAlbum: [],
    }
  },
  computed: {
    userInfo() {
      return useGameStore().userInfo || { nickname: '驯兽师', level: 1, exp: 0, avatar: '🐉' }
    },
    beasts() {
      return useGameStore().beasts || []
    },
    beastCount() {
      return this.beasts.length
    },
    expNeeded() {
      return (this.userInfo.level || 1) * 100
    },
    expPercent() {
      return ((this.userInfo.exp || 0) / this.expNeeded) * 100
    },
    collectedBeastCount() {
      return new Set(this.beasts.map((b) => b.id)).size
    },
  },
  onLoad() {
    this.loadStats()
    this.loadAchievements()
  },
  onShow() {
    this.loadStats()
    this.loadAchievements()
  },
  methods: {
    hasBeast(beastId) {
      return this.beasts.some((b) => b.id === beastId)
    },

    loadStats() {
      const gameData = getStorage(KEYS.GAME_STATS) || { battleCount: 0, winCount: 0 }
      this.battleCount = gameData.battleCount || 0
      this.winCount = gameData.winCount || 0
      this.winRate = this.battleCount > 0 ? Math.round((this.winCount / this.battleCount) * 100) : 0
    },

    loadAchievements() {
      const beasts = this.beasts
      const achievements = this.achievements
      achievements[0].unlocked = beasts.length >= 1
      achievements[1].unlocked = new Set(beasts.map((b) => b.id)).size >= 5
      achievements[3].unlocked = beasts.some((b) => b.rarity === 'legendary')
    },

    clearData() {
      uni.showModal({
        title: '确认清除',
        content: '清除后将丢失所有灵兽数据，确定继续吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '清除中...' })
            useGameStore().clearAll()
            uni.hideLoading()
            this.loadStats()
            this.loadAchievements()
            uni.showToast({ title: '数据已清除', icon: 'success' })
          }
        },
      })
    },

    showAbout() {
      uni.showModal({
        title: '灵兽传说',
        content: '一款基于地理位置的灵兽养成对战游戏\n\n前往君山岛景区的各个景点，抓捕传说中的灵兽！\n\n版本：1.0.0',
        showCancel: false,
      })
    },

    openBeastAlbum() {
      const myBeastIds = new Set(this.beasts.map((b) => b.id))
      this.beastAlbum = beastTypes.map((beast) => ({ ...beast, owned: myBeastIds.has(beast.id) }))
      this.showBeastAlbum = true
    },

    closeBeastAlbum() {
      this.showBeastAlbum = false
    },
  },
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  min-height: 100vh;
}

.profile-header {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 20rpx;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb, #f5576c);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56rpx;
  margin-right: 30rpx;
}

.user-info {
  flex: 1;
}

.user-name {
  color: #fff;
  font-size: 40rpx;
  font-weight: bold;
  display: block;
}

.user-level {
  color: #ffd700;
  font-size: 28rpx;
  margin-top: 10rpx;
  display: block;
}

.currency-card {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 107, 107, 0.2));
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border: 1rpx solid rgba(255, 215, 0, 0.3);
}

.currency-item {
  display: flex;
  align-items: center;
}

.currency-icon {
  font-size: 56rpx;
  margin-right: 20rpx;
}

.currency-info {
  display: flex;
  flex-direction: column;
}

.currency-name {
  color: rgba(255, 255, 255, 0.7);
  font-size: 26rpx;
}

.currency-value {
  color: #ffd700;
  font-size: 36rpx;
  font-weight: bold;
}

.currency-divider {
  width: 2rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.3);
}

.exp-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.exp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.exp-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
}

.exp-value {
  color: #fff;
  font-size: 28rpx;
}

.exp-bar {
  height: 20rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10rpx;
  overflow: hidden;
}

.exp-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffd700, #ff6b6b);
  border-radius: 10rpx;
}

.exp-tip {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 10rpx;
  display: block;
}

.stats-card, .achievements-card, .settings-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.card-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15rpx;
}

.stat-item {
  text-align: center;
}

.stat-num {
  color: #ffd700;
  font-size: 40rpx;
  font-weight: bold;
  display: block;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 22rpx;
  margin-top: 5rpx;
  display: block;
}

.achievements-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.achievement-item {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 20rpx;
}

.achievement-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  margin-right: 20rpx;
}

.achievement-info {
  flex: 1;
}

.achievement-name {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
}

.achievement-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 5rpx;
}

.achievement-status {
  color: #38ef7d;
  font-size: 24rpx;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border-radius: 12rpx;
}

.setting-item:active {
  background: rgba(255, 255, 255, 0.1);
}

.setting-icon {
  font-size: 32rpx;
  margin-right: 20rpx;
}

.setting-name {
  flex: 1;
  color: #fff;
  font-size: 28rpx;
}

.setting-arrow {
  color: rgba(255, 255, 255, 0.5);
  font-size: 32rpx;
}

.beast-album-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
}

.beast-album-preview {
  display: flex;
  align-items: center;
  gap: 15rpx;
  margin-bottom: 15rpx;
}

.album-preview-item {
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.album-preview-item.locked {
  background: rgba(255, 255, 255, 0.2);
  filter: grayscale(1);
}

.album-preview-more {
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.album-preview-more text {
  color: rgba(255, 255, 255, 0.5);
  font-size: 22rpx;
}

.beast-album-hint {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
}

.album-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.album-modal {
  width: 90%;
  max-height: 80vh;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 24rpx;
  overflow: hidden;
}

.album-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
}

.album-title {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
}

.album-close {
  color: rgba(255, 255, 255, 0.5);
  font-size: 36rpx;
  padding: 10rpx;
}

.album-content {
  padding: 20rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.album-item {
  display: flex;
  align-items: center;
  padding: 25rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  margin-bottom: 15rpx;
}

.album-item.not-owned {
  opacity: 0.5;
}

.album-item-icon {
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

.album-item.not-owned .album-item-icon {
  background: rgba(255, 255, 255, 0.2);
  filter: grayscale(1);
}

.album-item-info {
  flex: 1;
}

.album-item-name {
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  display: block;
}

.album-item-element {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 5rpx;
}

.album-item-status {
  font-size: 32rpx;
}
</style>
