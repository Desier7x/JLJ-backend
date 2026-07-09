<template>
  <view class="container">
    <view class="header">
      <view class="user-info">
        <view class="avatar">{{ userInfo.avatar || '🐉' }}</view>
        <view class="user-detail">
          <text class="user-name">{{ userInfo.nickname || '驯兽师' }}</text>
          <text class="user-level">Lv.{{ userInfo.level || 1 }} 驯兽师</text>
        </view>
        <view class="exp-bar">
          <view class="exp-fill" :style="{ width: expPercent + '%' }"></view>
          <text class="exp-text">{{ userInfo.exp || 0 }}/{{ expNeeded }}</text>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="card-header">
        <text class="title">🦾 我的灵兽</text>
        <text v-if="beasts.length > 3" class="more-link" @click="goToProfile">查看全部 ({{ beasts.length }})</text>
      </view>
      <view class="beast-list">
        <view v-for="(item, index) in displayedBeasts" :key="item.uid" class="beast-card" @click="selectBeast(index)">
          <view class="beast-icon">{{ item.icon }}</view>
          <view class="beast-info">
            <text class="beast-name">{{ item.name }}</text>
            <text class="beast-level">Lv.{{ item.level }}</text>
            <view class="hp-bar">
              <view class="hp-fill" :style="{ width: (item.currentHp / item.maxHp) * 100 + '%' }"></view>
            </view>
          </view>
          <text class="beast-element" :data-element="item.element">{{ item.displayElement }}</text>
        </view>
      </view>
      <view v-if="extraBeasts.length > 0" class="beast-thumbs">
        <view v-for="item in extraBeasts" :key="item.uid" class="beast-thumb" @click="selectBeast(item.originalIndex)">
          <view class="thumb-icon">{{ item.icon }}</view>
          <text class="thumb-level">Lv.{{ item.level }}</text>
        </view>
      </view>
      <view v-if="beasts.length === 0" class="empty-state">
        <text class="empty-icon">🐾</text>
        <text class="empty-text">还没有灵兽，快去抓捕吧！</text>
      </view>
    </view>

    <view class="menu-grid">
      <view class="menu-item" @click="goToCapture">
        <view class="menu-icon capture-icon">🎯</view>
        <text class="menu-text">灵兽抓捕</text>
      </view>
      <view class="menu-item" @click="goToBattle">
        <view class="menu-icon battle-icon">⚔️</view>
        <text class="menu-text">对战竞技</text>
      </view>
      <view class="menu-item" @click="goToTreasure">
        <view class="menu-icon treasure-icon">💎</view>
        <text class="menu-text">珍宝阁</text>
      </view>
      <view class="menu-item" @click="goToProfile">
        <view class="menu-icon profile-icon">👤</view>
        <text class="menu-text">个人中心</text>
      </view>
    </view>

    <view class="demo-entry" @click="goToSpriteDemo">
      <text class="demo-entry-icon">✨</text>
      <view class="demo-entry-text">
        <text class="demo-entry-title">灵兽动画演示</text>
        <text class="demo-entry-desc">看看灵兽动起来的效果</text>
      </view>
      <text class="demo-entry-arrow">›</text>
    </view>

    <view class="tips-card">
      <text class="tips-title">💡 游戏提示</text>
      <text class="tips-content">📍 请前往君山岛景区内的景点，才能抓捕灵兽哦！</text>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'

export default {
  computed: {
    userInfo() {
      return useGameStore().userInfo || { nickname: '驯兽师', level: 1, exp: 0, avatar: '🐉', silver: 0, pearls: 0 }
    },
    beasts() {
      return useGameStore().beasts || []
    },
    expNeeded() {
      return (this.userInfo.level || 1) * 100
    },
    expPercent() {
      return ((this.userInfo.exp || 0) / this.expNeeded) * 100
    },
    displayedBeasts() {
      return this.beasts.slice(0, 3)
    },
    extraBeasts() {
      return this.beasts.slice(3).map((item, index) => ({ ...item, originalIndex: index + 3 }))
    },
  },
  methods: {
    selectBeast(index) {
      useGameStore().selectBeast(index)
      uni.navigateTo({ url: '/pages/beast/beast' })
    },
    goToCapture() {
      uni.switchTab({ url: '/pages/capture/capture' })
    },
    goToBattle() {
      if (useGameStore().beasts.length === 0) {
        uni.showToast({ title: '请先抓捕灵兽', icon: 'none' })
        return
      }
      uni.switchTab({ url: '/pages/battle/battle' })
    },
    goToTreasure() {
      uni.navigateTo({ url: '/pages/treasure/treasure' })
    },
    goToProfile() {
      uni.switchTab({ url: '/pages/profile/profile' })
    },
    goToSpriteDemo() {
      uni.navigateTo({ url: '/pages/sprite-demo/sprite-demo' })
    },
  },
}
</script>

<style scoped>
.header {
  padding: 60rpx 30rpx 30rpx;
}

.user-info {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-radius: 20rpx;
  padding: 30rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb, #f5576c);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  margin-right: 25rpx;
}

.user-detail {
  flex: 1;
}

.user-name {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
  display: block;
}

.user-level {
  color: #ffd700;
  font-size: 28rpx;
  margin-top: 5rpx;
}

.exp-bar {
  height: 16rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8rpx;
  margin-top: 15rpx;
  overflow: visible;
  position: relative;
}

.exp-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffd700, #ff6b6b);
  border-radius: 8rpx;
}

.exp-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 22rpx;
  position: absolute;
  right: 0;
  top: 20rpx;
}

.beast-list {
  margin-top: 10rpx;
}

.beast-card {
  display: flex;
  align-items: center;
  padding: 25rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  margin-bottom: 15rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.beast-icon {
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

.beast-info {
  flex: 1;
}

.beast-name {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
}

.beast-level {
  color: #ffd700;
  font-size: 24rpx;
  margin-top: 5rpx;
  display: block;
}

.hp-bar {
  height: 10rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5rpx;
  margin-top: 10rpx;
  overflow: hidden;
}

.hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #11998e, #38ef7d);
  border-radius: 5rpx;
}

.beast-element {
  font-size: 24rpx;
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
}

.beast-element[data-element="gold"] {
  color: #ffd700;
  background: rgba(255, 215, 0, 0.2);
}

.beast-element[data-element="wood"] {
  color: #43e97b;
  background: rgba(67, 233, 123, 0.2);
}

.beast-element[data-element="water"] {
  color: #4facfe;
  background: rgba(79, 172, 254, 0.2);
}

.beast-element[data-element="fire"] {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.2);
}

.beast-element[data-element="earth"] {
  color: #a8906b;
  background: rgba(168, 144, 107, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.more-link {
  color: #3498db;
  font-size: 26rpx;
}

.beast-thumbs {
  display: flex;
  gap: 15rpx;
  padding: 15rpx 0;
  overflow-x: auto;
}

.beast-thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12rpx;
  min-width: 80rpx;
}

.thumb-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.thumb-level {
  color: rgba(255, 255, 255, 0.6);
  font-size: 20rpx;
  margin-top: 8rpx;
}

.empty-state {
  text-align: center;
  padding: 60rpx 0;
}

.empty-icon {
  font-size: 80rpx;
  display: block;
  margin-bottom: 20rpx;
}

.empty-text {
  color: rgba(255, 255, 255, 0.6);
  font-size: 28rpx;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-top: 20rpx;
}

.menu-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  text-align: center;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.menu-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  margin: 0 auto 20rpx;
}

.capture-icon {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.battle-icon {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.treasure-icon {
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
}

.profile-icon {
  background: linear-gradient(135deg, #fa709a, #fee140);
}

.menu-text {
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
}

.demo-entry {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(240, 147, 251, 0.3));
  border-radius: 16rpx;
  padding: 28rpx;
  margin-top: 30rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.15);
}

.demo-entry-icon {
  font-size: 48rpx;
  margin-right: 20rpx;
}

.demo-entry-text {
  flex: 1;
}

.demo-entry-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: block;
}

.demo-entry-desc {
  color: rgba(255, 255, 255, 0.65);
  font-size: 24rpx;
  margin-top: 6rpx;
  display: block;
}

.demo-entry-arrow {
  color: rgba(255, 255, 255, 0.6);
  font-size: 44rpx;
}

.tips-card {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 107, 107, 0.2));
  border-radius: 16rpx;
  padding: 25rpx;
  margin-top: 30rpx;
  border: 1rpx solid rgba(255, 215, 0, 0.3);
}

.tips-title {
  color: #ffd700;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 10rpx;
}

.tips-content {
  color: rgba(255, 255, 255, 0.8);
  font-size: 26rpx;
  line-height: 1.5;
}
</style>
