<template>
  <view class="container">
    <view class="header">
      <text class="title">💎 珍宝阁</text>
      <view class="currency-bar">
        <view class="currency-badge">
          <text class="currency-icon">💴</text>
          <text class="currency-text">{{ userInfo.silver || 0 }}</text>
        </view>
        <view class="currency-badge pearls">
          <text class="currency-icon">💎</text>
          <text class="currency-text">{{ userInfo.pearls || 0 }}</text>
        </view>
      </view>
    </view>

    <view class="tabs">
      <view class="tab-item" :class="{ active: activeTab === 'food' }" @click="switchTab('food')">
        <text class="tab-icon">🍖</text>
        <text class="tab-text">食物</text>
      </view>
      <view class="tab-item" :class="{ active: activeTab === 'tools' }" @click="switchTab('tools')">
        <text class="tab-icon">🔗</text>
        <text class="tab-text">道具</text>
      </view>
      <view class="tab-item" :class="{ active: activeTab === 'pills' }" @click="switchTab('pills')">
        <text class="tab-icon">💊</text>
        <text class="tab-text">属性丹</text>
      </view>
    </view>

    <view class="shop-content">
      <view v-if="activeTab === 'food'" class="items-grid">
        <view v-for="item in foodItems" :key="item.id" class="item-card" @click="buyItem(item)">
          <view class="item-icon">{{ item.icon }}</view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-desc">{{ item.description }}</text>
          </view>
          <view class="item-price">
            <text class="price-icon">💴</text>
            <text class="price-value">{{ item.price }}</text>
          </view>
          <text class="buy-btn">购买</text>
        </view>
      </view>

      <view v-if="activeTab === 'tools'" class="items-grid">
        <view v-for="item in toolItems" :key="item.id" class="item-card" @click="buyItem(item)">
          <view class="item-icon tool">{{ item.icon }}</view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-desc">{{ item.description }}</text>
          </view>
          <view class="item-price">
            <text class="price-icon">💴</text>
            <text class="price-value">{{ item.price }}</text>
          </view>
          <text class="buy-btn">购买</text>
        </view>
      </view>

      <view v-if="activeTab === 'pills'" class="items-grid">
        <view v-for="item in pillItems" :key="item.id" class="item-card" @click="buyItem(item)">
          <view class="item-icon pill">{{ item.icon }}</view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-desc">{{ item.description }}</text>
          </view>
          <view class="item-price pearls">
            <text class="price-icon">💎</text>
            <text class="price-value">{{ item.price }}</text>
          </view>
          <text class="buy-btn">购买</text>
        </view>
      </view>
    </view>

    <view class="tips-card">
      <text class="tips-title">💡 提示</text>
      <text class="tips-content">食物可以恢复灵兽生命值，属性丹可以永久提升灵兽属性！</text>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'

const foodItems = [
  { id: 1, name: '灵兽口粮', icon: '🍖', price: 10, description: '恢复灵兽20点生命值', effect: { type: 'heal', value: 20 } },
  { id: 2, name: '高级肉干', icon: '🥩', price: 25, description: '恢复灵兽50点生命值', effect: { type: 'heal', value: 50 } },
  { id: 3, name: '灵草精华', icon: '🌿', price: 50, description: '恢复灵兽100点生命值', effect: { type: 'heal', value: 100 } },
  { id: 4, name: '仙泉水', icon: '💧', price: 80, description: '恢复灵兽全部生命值', effect: { type: 'heal', value: 'full' } },
  { id: 5, name: '元气丹', icon: '🔴', price: 100, description: '恢复灵兽150点生命值', effect: { type: 'heal', value: 150 } },
  { id: 6, name: '大补丸', icon: '🟡', price: 150, description: '恢复灵兽200点生命值', effect: { type: 'heal', value: 200 } },
]

const toolItems = [
  { id: 201, name: '捆仙索', icon: '🔗', price: 1, description: '可用于抓捕传说级灵兽，大幅提高抓捕传说灵兽的概率', effect: { type: 'kunxiansuo', value: 1 } },
]

const pillItems = [
  { id: 101, name: '力量丹', icon: '💪', price: 5, description: '永久提升攻击+5', effect: { type: 'attack', value: 5 } },
  { id: 102, name: '防御丹', icon: '🛡️', price: 5, description: '永久提升防御+5', effect: { type: 'defense', value: 5 } },
  { id: 103, name: '生命丹', icon: '❤️', price: 8, description: '永久提升生命上限+20', effect: { type: 'hp', value: 20 } },
  { id: 104, name: '敏捷丹', icon: '⚡', price: 6, description: '永久提升速度+3', effect: { type: 'speed', value: 3 } },
  { id: 105, name: '超级力量丹', icon: '🌟', price: 15, description: '永久提升攻击+15', effect: { type: 'attack', value: 15 } },
  { id: 106, name: '超级防御丹', icon: '🛡️', price: 15, description: '永久提升防御+15', effect: { type: 'defense', value: 15 } },
]

export default {
  data() {
    return {
      activeTab: 'food',
      foodItems,
      pillItems,
      toolItems,
    }
  },
  computed: {
    userInfo() {
      return useGameStore().userInfo || { silver: 0, pearls: 0 }
    },
  },
  methods: {
    switchTab(tab) {
      this.activeTab = tab
    },

    buyItem(item) {
      const game = useGameStore()
      const userInfo = game.userInfo
      const beasts = game.beasts

      if (beasts.length === 0) {
        uni.showToast({ title: '请先抓捕灵兽', icon: 'none' })
        return
      }

      const isPearls = this.activeTab === 'pills'
      const currency = isPearls ? 'pearls' : 'silver'
      const currentAmount = userInfo[currency] || 0

      if (currentAmount < item.price) {
        uni.showToast({ title: isPearls ? '灵珠不足' : '银票不足', icon: 'none' })
        return
      }

      userInfo[currency] -= item.price
      game.saveUserData(userInfo)

      if (item.effect.type === 'heal') {
        this.healBeasts(item.effect.value)
      } else if (item.effect.type === 'kunxiansuo') {
        this.addKunXianSuo(item.effect.value)
      } else {
        this.enhanceBeasts(item.effect)
      }

      uni.showToast({ title: `购买成功！${item.name}`, icon: 'success' })
    },

    addKunXianSuo(amount) {
      const game = useGameStore()
      const userInfo = game.userInfo || {}
      userInfo.kunxianSuo = (userInfo.kunxianSuo || 0) + amount
      game.saveUserData(userInfo)
    },

    healBeasts(healValue) {
      const game = useGameStore()
      game.beasts.forEach((beast) => {
        if (healValue === 'full') {
          beast.currentHp = beast.maxHp
        } else {
          beast.currentHp = Math.min(beast.maxHp, beast.currentHp + healValue)
        }
      })
      game.saveBeastsData()
    },

    enhanceBeasts(effect) {
      const game = useGameStore()
      game.beasts.forEach((beast) => {
        if (effect.type === 'attack') {
          beast.stats.attack += effect.value
        } else if (effect.type === 'defense') {
          beast.stats.defense += effect.value
        } else if (effect.type === 'hp') {
          beast.maxHp += effect.value
          beast.currentHp += effect.value
        } else if (effect.type === 'speed') {
          beast.stats.speed += effect.value
        }
      })
      game.saveBeastsData()
    },
  },
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #fff;
}

.currency-bar {
  display: flex;
  gap: 15rpx;
}

.currency-badge {
  display: flex;
  align-items: center;
  background: rgba(255, 215, 0, 0.2);
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
}

.currency-badge.pearls {
  background: rgba(102, 126, 234, 0.3);
}

.currency-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
}

.currency-text {
  color: #ffd700;
  font-size: 26rpx;
  font-weight: bold;
}

.currency-badge.pearls .currency-text {
  color: #667eea;
}

.tabs {
  display: flex;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 8rpx;
  margin-bottom: 20rpx;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx;
  border-radius: 12rpx;
  transition: all 0.3s;
}

.tab-item.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.5), rgba(118, 75, 162, 0.5));
}

.tab-icon {
  font-size: 32rpx;
  margin-right: 10rpx;
}

.tab-text {
  color: #fff;
  font-size: 28rpx;
}

.shop-content {
  margin-bottom: 20rpx;
}

.items-grid {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.item-card {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 25rpx;
  position: relative;
}

.item-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 20rpx;
}

.item-icon.pill {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.item-icon.tool {
  background: linear-gradient(135deg, #f39c12, #e74c3c);
}

.item-info {
  flex: 1;
}

.item-name {
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  display: block;
}

.item-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 5rpx;
  display: block;
}

.item-price {
  display: flex;
  align-items: center;
  background: rgba(255, 215, 0, 0.2);
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
  margin-right: 20rpx;
}

.item-price.pearls {
  background: rgba(102, 126, 234, 0.3);
}

.price-icon {
  font-size: 24rpx;
  margin-right: 8rpx;
}

.price-value {
  color: #ffd700;
  font-size: 28rpx;
  font-weight: bold;
}

.item-price.pearls .price-value {
  color: #667eea;
}

.buy-btn {
  background: linear-gradient(135deg, #2ed573, #11998e);
  color: #fff;
  padding: 15rpx 30rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
  font-weight: bold;
}

.buy-btn:active {
  transform: scale(0.95);
}

.tips-card {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 107, 107, 0.2));
  border-radius: 16rpx;
  padding: 25rpx;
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
