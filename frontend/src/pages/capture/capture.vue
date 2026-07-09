<template>
  <view class="container">
    <view class="location-header">
      <view class="location-info">
        <text class="location-icon">📍</text>
        <text class="location-text">{{ currentLocation }}</text>
      </view>
      <view class="status-badge" :class="isInArea ? 'status-in' : 'status-out'">
        {{ isInArea ? '✓ 可抓捕区域' : '✗ 非抓捕区域' }}
      </view>
    </view>

    <view class="explore-section" @click="openExplorePanel">
      <view class="explore-card">
        <view class="explore-header">
          <view class="explore-icon">🧭</view>
          <view class="explore-info">
            <text class="explore-title">探索任务</text>
            <view class="explore-status">
              <text v-if="exploringBeasts.length > 0">{{ exploringBeasts.length }} 只探索中</text>
              <text v-else>点击派遣灵兽探索</text>
            </view>
          </view>
          <view class="explore-arrow">›</view>
        </view>
        <view class="explore-progress-list" v-if="exploringBeasts.length > 0">
          <view v-for="item in exploringBeasts" :key="item.uid" class="explore-progress-item">
            <view class="progress-beast-icon">{{ item.icon }}</view>
            <view class="progress-bar-container">
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: (item.progress || 0) + '%' }"></view>
              </view>
              <text class="progress-time">{{ item.remainingTime || '计算中...' }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="scan-area" @click="scanForBeast">
      <view class="scan-circle">
        <view class="scan-ring"></view>
        <view class="scan-ring delay-1"></view>
        <view class="scan-ring delay-2"></view>
        <view class="scan-particles">
          <view class="particle" v-for="n in 10" :key="n"></view>
        </view>
        <view class="scan-center">
          <text class="scan-icon">🔮</text>
          <text class="scan-text">{{ scanning ? '✨ 召唤灵兽中...' : '🌟 点击召唤' }}</text>
        </view>
      </view>
    </view>

    <view class="nearby-spots">
      <text class="section-title">📍 附近景点</text>
      <view class="spot-list">
        <view v-for="item in nearbySpots" :key="item.id" class="spot-item" @click="selectSpot(item.id)">
          <view class="spot-icon">{{ getSpotIcon(item.id) }}</view>
          <view class="spot-info">
            <text class="spot-name">{{ item.name }}</text>
            <text class="spot-distance">{{ item.distance }}m</text>
          </view>
          <view class="spot-status">
            <text v-if="item.distance < 50" class="status-close">近</text>
            <text v-else class="status-far">远</text>
          </view>
        </view>
      </view>
    </view>

    <view class="kunxian-panel">
      <view class="kunxian-header">
        <text class="kunxian-icon">🔗</text>
        <text class="kunxian-label">捆仙索</text>
        <text class="kunxian-count">x{{ kunxianCount }}</text>
      </view>
      <view class="kunxian-desc">
        <text class="desc-text">使用捆仙索可大幅提高抓捕传说级灵兽的概率</text>
      </view>
      <view class="kunxian-action">
        <view class="kunxian-btn" :class="{ active: useKunXianSuo }" @click="toggleKunXianSuo">
          <text class="kunxian-text">{{ useKunXianSuo ? '✓ 已启用' : '使用捆仙索' }}</text>
        </view>
      </view>
      <view class="kunxian-effect" v-if="useKunXianSuo">
        <text class="effect-text">✨ 传说灵兽概率: 100%</text>
      </view>
    </view>

    <view v-if="foundBeast" class="beast-modal">
      <view class="modal-content">
        <view class="beast-capture-header">
          <text class="capture-title">发现灵兽！</text>
        </view>
        <view class="beast-preview">
          <view class="preview-icon-container">
            <view class="preview-icon-glow"></view>
            <view class="preview-icon">{{ foundBeast.icon }}</view>
          </view>
          <text class="preview-name">{{ foundBeast.name }}</text>
          <text class="preview-rarity">{{ getRarityText(foundBeast.rarity) }}</text>
          <view class="quality-badge" :style="{ color: getQualityColor(foundBeast.quality) }">
            ⭐ {{ getQualityText(foundBeast.quality) }}
          </view>
          <text class="preview-desc">{{ foundBeast.description }}</text>
        </view>
        <view class="capture-actions">
          <view class="capture-btn" @click="attemptCapture">
            <text class="btn-text">🎣 抓捕{{ useKunXianSuo ? '(捆仙索)' : '' }}</text>
          </view>
          <view class="cancel-btn" @click="closeModal">
            <text class="btn-text">❌ 离开</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="captureSuccess" class="success-modal">
      <view class="modal-content success-content">
        <view class="success-fireworks">
          <view class="firework" v-for="n in 6" :key="n"></view>
        </view>
        <view class="success-icon">🎉</view>
        <text class="success-title">🎉 抓捕成功！</text>
        <view class="success-beast">
          <text class="beast-emoji">{{ capturedBeast.icon }}</text>
          <text class="beast-name">{{ capturedBeast.name }}</text>
          <view class="beast-quality" :style="{ color: getQualityColor(capturedBeast.quality) }">
            ⭐ {{ getQualityText(capturedBeast.quality) }}
          </view>
        </view>
        <view class="success-btn" @click="closeSuccessModal">
          <text class="btn-text">确定</text>
        </view>
      </view>
    </view>

    <view v-if="showExplorePanel" class="explore-modal" @click="closeExplorePanel">
      <view class="explore-modal-content" @click.stop>
        <view class="explore-modal-header">
          <text class="explore-modal-title">🧭 派遣探索</text>
          <view class="close-btn" @click="closeExplorePanel">✕</view>
        </view>

        <view class="explore-section">
          <text class="section-label">选择灵兽</text>
          <view class="beast-grid">
            <view v-for="item in availableBeasts" :key="item.uid"
                  class="beast-item" :class="{ selected: selectedBeastUid === item.uid }"
                  @click="selectBeastForExplore(item.uid)">
              <view class="beast-avatar">{{ item.icon }}</view>
              <text class="beast-name">{{ item.name }}</text>
              <view v-if="selectedBeastUid === item.uid" class="selected-mark">✓</view>
            </view>
            <view v-if="availableBeasts.length === 0" class="empty-beast">
              <text class="empty-text">暂无可用灵兽</text>
            </view>
          </view>
        </view>

        <view class="explore-section">
          <text class="section-label">探索时长</text>
          <view class="duration-options">
            <view v-for="item in exploreDurations" :key="item.id"
                  class="duration-item" :class="{ selected: selectedDurationId === item.id }"
                  @click="selectDuration(item.id)">
              <text class="duration-name">{{ item.name }}</text>
              <text class="duration-bonus">{{ item.bonus }}奖励</text>
            </view>
          </view>
        </view>

        <view class="explore-tips">
          <text class="tips-title">💡 探索说明</text>
          <text class="tips-content">• 灵兽探索期间无法参与战斗</text>
          <text class="tips-content">• 探索时间越长，奖励越丰富</text>
          <text class="tips-content">• 可获得银票、灵珠、灵气等奖励</text>
        </view>

        <view class="explore-actions">
          <view class="explore-btn" @click="startExplore">
            <text class="btn-text">🚀 出发探索</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'
import { jingShanSpots, getRandomBeast, qualityTypes } from '../../data/beasts.js'

const EXPLORE_DURATIONS = [
  { id: 1, name: '1小时', duration: 3600000, bonus: 1 },
  { id: 2, name: '2小时', duration: 7200000, bonus: 1.5 },
]

const EXPLORE_DURATION_OPTIONS = [
  { id: 1, name: '1小时', bonus: '1.0x' },
  { id: 2, name: '2小时', bonus: '1.5x' },
]

export default {
  data() {
    return {
      currentLocation: '获取位置中...',
      isInArea: false,
      scanning: false,
      foundBeast: null,
      captureSuccess: false,
      capturedBeast: null,
      nearbySpots: [],
      kunxianCount: 0,
      useKunXianSuo: false,
      exploringBeasts: [],
      showExplorePanel: false,
      selectedBeast: null,
      selectedBeastUid: '',
      selectedDuration: EXPLORE_DURATIONS[0],
      selectedDurationId: 1,
      availableBeasts: [],
      exploreDurations: EXPLORE_DURATION_OPTIONS,
    }
  },
  onLoad() {
    this.getMockLocation()
    this.loadKunXianSuo()
  },
  onShow() {
    this.loadKunXianSuo()
    this.loadExploringBeasts()
    this.startTicker()
  },
  onHide() {
    this.stopTicker()
  },
  onUnload() {
    this.stopTicker()
  },
  methods: {
    loadKunXianSuo() {
      const userInfo = useGameStore().userInfo || {}
      this.kunxianCount = userInfo.kunxianSuo || 0
    },

    getMockLocation() {
      const mockLatitude = 29.3368
      const mockLongitude = 113.0835
      this.currentLocation = '模拟位置: 君山岛 - 二妃墓'
      this.isInArea = true
      this.calculateNearbySpots(mockLatitude, mockLongitude)
      uni.showToast({ title: '使用模拟位置', icon: 'none', duration: 1500 })
    },

    calculateDistance(lat1, lon1, lat2, lon2) {
      const R = 6371000
      const dLat = this.toRad(lat2 - lat1)
      const dLon = this.toRad(lon2 - lon1)
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      return R * c
    },

    toRad(deg) {
      return deg * (Math.PI / 180)
    },

    calculateNearbySpots(latitude, longitude) {
      const spots = jingShanSpots.map((spot) => {
        const distance = Math.round(this.calculateDistance(latitude, longitude, spot.latitude, spot.longitude))
        return { ...spot, distance }
      }).sort((a, b) => a.distance - b.distance)
      this.nearbySpots = spots.slice(0, 5)
    },

    scanForBeast() {
      if (!this.isInArea) {
        uni.showToast({ title: '请前往君山岛景区', icon: 'none' })
        return
      }
      if (this.scanning) return
      this.scanning = true
      setTimeout(() => {
        const closeSpot = this.nearbySpots[0]
        if (closeSpot) {
          const beast = getRandomBeast(closeSpot.id, this.useKunXianSuo)
          if (beast) {
            this.foundBeast = beast
            this.scanning = false
          } else {
            uni.showToast({ title: '没有发现灵兽', icon: 'none' })
            this.scanning = false
          }
        } else {
          uni.showToast({ title: '请靠近景点', icon: 'none' })
          this.scanning = false
        }
      }, 2000)
    },

    selectSpot(spotId) {
      this.scanning = true
      setTimeout(() => {
        const beast = getRandomBeast(spotId, this.useKunXianSuo)
        if (beast) {
          this.foundBeast = beast
          this.scanning = false
        } else {
          uni.showToast({ title: '没有发现灵兽', icon: 'none' })
          this.scanning = false
        }
      }, 2000)
    },

    toggleKunXianSuo() {
      if (this.kunxianCount <= 0) {
        uni.showModal({
          title: '提示',
          content: '捆仙索不足！\n\n💡 可在【珍宝阁】→【道具】中购买，1银票/个\n\n捆仙索作用：使用后100%抓捕到传说级灵兽',
          showCancel: false,
        })
        return
      }
      const newValue = !this.useKunXianSuo
      this.useKunXianSuo = newValue
      if (newValue) {
        uni.showModal({
          title: '🔗 已启用捆仙索',
          content: '使用捆仙索后：\n• 传说灵兽出现概率：100%\n• 抓捕成功后将消耗1个捆仙索',
          showCancel: false,
        })
      } else {
        uni.showToast({ title: '已取消捆仙索', icon: 'none' })
      }
    },

    attemptCapture() {
      const game = useGameStore()
      const beast = this.foundBeast
      if (this.useKunXianSuo) {
        const userInfo = game.userInfo || {}
        userInfo.kunxianSuo = (userInfo.kunxianSuo || 0) - 1
        game.saveUserData(userInfo)
        this.kunxianCount = userInfo.kunxianSuo
        this.useKunXianSuo = false
      }
      const captureRate = this.getCaptureRate(beast.rarity)
      const random = Math.random()
      if (random < captureRate) {
        game.addBeast(beast)
        this.capturedBeast = beast
        this.captureSuccess = true
        this.foundBeast = null
      } else {
        this.giveConsolationReward()
        this.closeModal()
      }
    },

    giveConsolationReward() {
      const game = useGameStore()
      const isSilver = Math.random() > 0.3
      const beast = this.foundBeast
      let baseAmount = 5
      switch (beast.rarity) {
        case 'common': baseAmount = 5; break
        case 'rare': baseAmount = 10; break
        case 'legendary': baseAmount = 20; break
      }
      const amount = Math.floor(baseAmount * (0.7 + Math.random() * 0.6))
      const userInfo = game.userInfo || { silver: 0, pearls: 0 }
      if (isSilver) {
        userInfo.silver = (userInfo.silver || 0) + amount
        uni.showToast({ title: `抓捕失败，获得 ${amount} 银票`, icon: 'none' })
      } else {
        userInfo.pearls = (userInfo.pearls || 0) + Math.floor(amount / 2)
        uni.showToast({ title: `抓捕失败，获得 ${Math.floor(amount / 2)} 灵珠`, icon: 'none' })
      }
      game.saveUserData(userInfo)
    },

    getCaptureRate(rarity) {
      switch (rarity) {
        case 'common': return 0.7
        case 'rare': return 0.4
        case 'legendary': return 0.2
        default: return 0.5
      }
    },

    closeModal() {
      this.foundBeast = null
    },

    closeSuccessModal() {
      this.captureSuccess = false
      this.capturedBeast = null
    },

    getSpotIcon(spotId) {
      const icons = {
        erfeimu: '🏛️', dongtingmiao: '⛩️', liuyijing: '⛲', feilaizhong: '🔔',
        langyinting: '🏯', entrance: '🚪', youyuanqiao: '🌉', xiangfeici: '🕌',
      }
      return icons[spotId] || '📍'
    },

    getRarityText(rarity) {
      switch (rarity) {
        case 'common': return '普通'
        case 'rare': return '稀有'
        case 'legendary': return '传说'
        default: return '未知'
      }
    },

    getQualityText(quality) {
      return (qualityTypes[quality] && qualityTypes[quality].name) || '普通'
    },

    getQualityColor(quality) {
      return (qualityTypes[quality] && qualityTypes[quality].color) || '#9ca3af'
    },

    // ========== 探索系统 ==========
    startTicker() {
      this.stopTicker()
      this._ticker = setInterval(() => {
        this.loadExploringBeasts()
      }, 1000)
    },

    stopTicker() {
      if (this._ticker) {
        clearInterval(this._ticker)
        this._ticker = null
      }
    },

    loadExploringBeasts() {
      const game = useGameStore()
      const userInfo = game.userInfo || {}
      const exploring = userInfo.exploringBeasts || []
      const now = Date.now()

      const activeExploring = exploring.filter((item) => item.endTime > now).map((item) => {
        const total = item.endTime - item.startTime
        const elapsed = now - item.startTime
        const progress = Math.min(100, (elapsed / total) * 100)
        const remaining = item.endTime - now
        const hours = Math.floor(remaining / 3600000)
        const minutes = Math.floor((remaining % 3600000) / 60000)
        const seconds = Math.floor((remaining % 60000) / 1000)
        let remainingTime
        if (hours > 0) {
          remainingTime = `${hours}时${minutes}分${seconds}秒`
        } else if (minutes > 0) {
          remainingTime = `${minutes}分${seconds}秒`
        } else {
          remainingTime = `${seconds}秒`
        }
        return { ...item, progress, remainingTime }
      })

      this.exploringBeasts = activeExploring
      this.checkCompletedExplorations(exploring, activeExploring)
    },

    checkCompletedExplorations(allExploring, activeExploring) {
      const completed = allExploring.filter((item) => item.endTime <= Date.now())
      if (completed.length > 0) {
        completed.forEach((item) => this.showExploreReward(item))
        const game = useGameStore()
        const userInfo = game.userInfo
        userInfo.exploringBeasts = activeExploring
        game.saveUserData(userInfo)
      }
    },

    openExplorePanel() {
      const game = useGameStore()
      const exploringUids = new Set(this.exploringBeasts.map((b) => b.uid))
      this.availableBeasts = game.beasts.filter((b) => !exploringUids.has(b.uid))
      this.showExplorePanel = true
      this.selectedBeast = null
      this.selectedBeastUid = ''
      this.selectedDuration = EXPLORE_DURATIONS[0]
      this.selectedDurationId = 1
    },

    closeExplorePanel() {
      this.showExplorePanel = false
      this.selectedBeast = null
    },

    selectBeastForExplore(uid) {
      const beast = useGameStore().beasts.find((b) => b.uid === uid)
      this.selectedBeast = beast
      this.selectedBeastUid = beast ? beast.uid : ''
    },

    selectDuration(id) {
      const duration = EXPLORE_DURATIONS.find((d) => d.id === id)
      if (duration) {
        this.selectedDuration = duration
        this.selectedDurationId = id
      }
    },

    startExplore() {
      const game = useGameStore()
      const selectedBeast = this.selectedBeast
      const selectedDuration = this.selectedDuration
      if (!selectedBeast) {
        uni.showToast({ title: '请选择灵兽', icon: 'none' })
        return
      }
      const now = Date.now()
      const endTime = now + selectedDuration.duration
      const exploreRecord = {
        uid: selectedBeast.uid,
        icon: selectedBeast.icon,
        name: selectedBeast.name,
        startTime: now,
        endTime,
        duration: selectedDuration.duration,
        bonus: selectedDuration.bonus,
      }
      const userInfo = game.userInfo || {}
      const exploringBeasts = userInfo.exploringBeasts || []
      exploringBeasts.push(exploreRecord)
      userInfo.exploringBeasts = exploringBeasts
      game.saveUserData(userInfo)

      this.exploringBeasts = [...this.exploringBeasts, exploreRecord]
      this.showExplorePanel = false
      this.selectedBeast = null
      uni.showToast({ title: `${selectedBeast.name} 出发探索！`, icon: 'success' })
    },

    showExploreReward(exploreRecord) {
      const game = useGameStore()
      const rewards = this.generateExploreRewards(exploreRecord.bonus)
      let rewardText = `${exploreRecord.name} 探索归来！\n\n获得奖励：\n`
      const userInfo = game.userInfo || { silver: 0, pearls: 0, essence: 0 }
      if (rewards.silver > 0) {
        userInfo.silver = (userInfo.silver || 0) + rewards.silver
        rewardText += `💰 银票 x${rewards.silver}\n`
      }
      if (rewards.pearls > 0) {
        userInfo.pearls = (userInfo.pearls || 0) + rewards.pearls
        rewardText += `💎 灵珠 x${rewards.pearls}\n`
      }
      if (rewards.essence > 0) {
        userInfo.essence = (userInfo.essence || 0) + rewards.essence
        rewardText += `✨ 灵气 x${rewards.essence}\n`
      }
      game.saveUserData(userInfo)
      uni.showModal({ title: '🎉 探索完成！', content: rewardText, showCancel: false })
    },

    generateExploreRewards(bonus) {
      const rewards = { silver: 0, pearls: 0, essence: 0 }
      const baseSilver = Math.floor((20 + Math.random() * 30) * bonus)
      const basePearls = Math.floor((5 + Math.random() * 10) * bonus)
      const baseEssence = Math.floor((10 + Math.random() * 20) * bonus)
      const rand = Math.random()
      if (rand < 0.5) {
        rewards.silver = baseSilver * 2
        rewards.pearls = Math.floor(basePearls * 0.5)
        rewards.essence = Math.floor(baseEssence * 0.5)
      } else if (rand < 0.8) {
        rewards.silver = baseSilver
        rewards.pearls = basePearls
        rewards.essence = baseEssence
      } else {
        rewards.silver = Math.floor(baseSilver * 0.5)
        rewards.pearls = basePearls * 2
        rewards.essence = baseEssence * 1.5
      }
      return rewards
    },
  },
}
</script>

<style scoped>
.location-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.location-info {
  display: flex;
  align-items: center;
}

.location-icon {
  font-size: 32rpx;
  margin-right: 10rpx;
}

.location-text {
  color: #fff;
  font-size: 28rpx;
}

.status-badge {
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.status-in {
  background: rgba(56, 239, 125, 0.3);
  color: #38ef7d;
}

.status-out {
  background: rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
}

.scan-area {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 165, 0, 0.1));
  border-radius: 30rpx;
  padding: 60rpx;
  margin-bottom: 30rpx;
  border: 3rpx solid rgba(255, 215, 0, 0.5);
  position: relative;
  overflow: hidden;
}

.scan-area::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: conic-gradient(from 0deg, transparent, rgba(255, 215, 0, 0.3), transparent, rgba(255, 215, 0, 0.3), transparent);
  animation: rotate 3s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.scan-circle {
  position: relative;
  width: 400rpx;
  height: 400rpx;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scan-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 4rpx solid transparent;
  border-radius: 50%;
  animation: pulse 2s infinite;
  background: linear-gradient(#ffd700, #ff6b6b) border-box;
  mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

.delay-1 {
  animation-delay: 0.6s;
}

.delay-2 {
  animation-delay: 1.2s;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
    box-shadow: 0 0 20rpx rgba(255, 215, 0, 0.8), 0 0 40rpx rgba(255, 215, 0, 0.4);
  }
  50% {
    box-shadow: 0 0 40rpx rgba(255, 215, 0, 1), 0 0 80rpx rgba(255, 215, 0, 0.6);
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
    box-shadow: 0 0 10rpx rgba(255, 215, 0, 0.2);
  }
}

.scan-particles {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: 8rpx;
  height: 8rpx;
  background: #ffd700;
  border-radius: 50%;
  animation: particleFloat 3s ease-in-out infinite;
}

.particle:nth-child(1) { top: 20%; left: 50%; animation-delay: 0s; }
.particle:nth-child(2) { top: 30%; left: 70%; animation-delay: 0.3s; }
.particle:nth-child(3) { top: 40%; left: 30%; animation-delay: 0.6s; }
.particle:nth-child(4) { top: 50%; left: 80%; animation-delay: 0.9s; }
.particle:nth-child(5) { top: 60%; left: 20%; animation-delay: 1.2s; }
.particle:nth-child(6) { top: 70%; left: 60%; animation-delay: 1.5s; }
.particle:nth-child(7) { top: 80%; left: 40%; animation-delay: 1.8s; }
.particle:nth-child(8) { top: 25%; left: 25%; animation-delay: 2.1s; }
.particle:nth-child(9) { top: 75%; left: 75%; animation-delay: 2.4s; }
.particle:nth-child(10) { top: 35%; left: 65%; animation-delay: 2.7s; }

@keyframes particleFloat {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.3;
  }
  50% {
    transform: translateY(-30rpx) scale(1.5);
    opacity: 1;
  }
}

.scan-center {
  text-align: center;
}

.scan-icon {
  font-size: 80rpx;
  display: block;
  margin-bottom: 20rpx;
}

.scan-text {
  color: #fff;
  font-size: 32rpx;
}

.section-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  display: block;
}

.spot-list {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 20rpx;
}

.spot-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
}

.spot-item:last-child {
  border-bottom: none;
}

.spot-icon {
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

.spot-info {
  flex: 1;
}

.spot-name {
  color: #fff;
  font-size: 30rpx;
  display: block;
}

.spot-distance {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  margin-top: 5rpx;
}

.spot-status {
  text-align: right;
}

.status-close {
  color: #38ef7d;
  font-size: 24rpx;
}

.status-far {
  color: #ffd700;
  font-size: 24rpx;
}

.kunxian-panel {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 165, 0, 0.1));
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid rgba(255, 215, 0, 0.3);
}

.kunxian-header {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.kunxian-icon {
  font-size: 36rpx;
  margin-right: 12rpx;
}

.kunxian-label {
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  margin-right: 10rpx;
}

.kunxian-count {
  color: #ffd700;
  font-size: 32rpx;
  font-weight: bold;
}

.kunxian-desc {
  margin-bottom: 20rpx;
}

.desc-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  line-height: 1.5;
}

.kunxian-action {
  display: flex;
  justify-content: center;
}

.kunxian-btn {
  background: linear-gradient(135deg, #f39c12, #e74c3c);
  padding: 15rpx 40rpx;
  border-radius: 30rpx;
  transition: all 0.3s;
}

.kunxian-btn.active {
  background: linear-gradient(135deg, #27ae60, #1e8449);
}

.kunxian-text {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
}

.kunxian-effect {
  text-align: center;
  margin-top: 15rpx;
  padding-top: 15rpx;
  border-top: 1rpx dashed rgba(255, 215, 0, 0.3);
}

.effect-text {
  color: #ffd700;
  font-size: 24rpx;
  font-weight: bold;
}

.beast-modal, .success-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 650rpx;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 30rpx;
  padding: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.success-content {
  text-align: center;
  position: relative;
  overflow: hidden;
}

.success-content::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, transparent 70%);
  animation: successGlow 1s ease-out infinite alternate;
}

@keyframes successGlow {
  from { opacity: 0.5; transform: scale(1); }
  to { opacity: 1; transform: scale(1.2); }
}

.success-fireworks {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.firework {
  position: absolute;
  width: 20rpx;
  height: 20rpx;
  background: #ffd700;
  border-radius: 50%;
  animation: fireworkBurst 0.8s ease-out forwards;
}

.firework:nth-child(1) { top: 20%; left: 20%; animation-delay: 0s; }
.firework:nth-child(2) { top: 20%; right: 20%; animation-delay: 0.1s; }
.firework:nth-child(3) { bottom: 30%; left: 30%; animation-delay: 0.2s; }
.firework:nth-child(4) { bottom: 30%; right: 30%; animation-delay: 0.3s; }
.firework:nth-child(5) { top: 50%; left: 10%; animation-delay: 0.4s; }
.firework:nth-child(6) { top: 50%; right: 10%; animation-delay: 0.5s; }

@keyframes fireworkBurst {
  0% { transform: scale(0); opacity: 1; }
  50% { transform: scale(3); opacity: 0.8; }
  100% { transform: scale(5); opacity: 0; }
}

.success-icon {
  font-size: 120rpx;
  display: block;
  margin-bottom: 20rpx;
  animation: bounceIn 0.6s ease-out;
  position: relative;
  z-index: 1;
}

@keyframes bounceIn {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.3); }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); opacity: 1; }
}

.beast-capture-header {
  text-align: center;
  margin-bottom: 30rpx;
  position: relative;
}

.capture-title {
  color: #ffd700;
  font-size: 40rpx;
  font-weight: bold;
  text-shadow: 0 0 20rpx rgba(255, 215, 0, 0.8);
  animation: captureTitleGlow 0.8s ease-out infinite alternate;
}

@keyframes captureTitleGlow {
  from { text-shadow: 0 0 10rpx rgba(255, 215, 0, 0.5); }
  to { text-shadow: 0 0 30rpx rgba(255, 215, 0, 1); }
}

.beast-preview {
  text-align: center;
  padding: 30rpx 0;
  position: relative;
}

.preview-icon-container {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  margin: 0 auto 20rpx;
}

.preview-icon {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 80rpx;
  margin: 10rpx;
  animation: beastReveal 0.6s ease-out;
  box-shadow: 0 0 30rpx rgba(255, 215, 0, 0.6);
}

@keyframes beastReveal {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.2); }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); opacity: 1; }
}

.preview-icon-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.5) 0%, transparent 70%);
  animation: iconGlowPulse 1.5s ease-out infinite alternate;
}

@keyframes iconGlowPulse {
  from { opacity: 0.5; transform: scale(1); }
  to { opacity: 1; transform: scale(1.1); }
}

.preview-name {
  color: #fff;
  font-size: 44rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 10rpx;
  text-shadow: 0 0 10rpx rgba(255, 215, 0, 0.5);
}

.preview-rarity {
  color: #ffd700;
  font-size: 28rpx;
  display: block;
  margin-bottom: 10rpx;
}

.quality-badge {
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 15rpx;
  display: block;
  text-shadow: 0 0 10rpx currentColor;
}

.preview-desc {
  color: rgba(255, 255, 255, 0.7);
  font-size: 26rpx;
}

.capture-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
}

.capture-btn {
  flex: 1;
  background: linear-gradient(135deg, #43e97b, #38f9d7);
  border-radius: 50rpx;
  padding: 25rpx;
  text-align: center;
}

.cancel-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50rpx;
  padding: 25rpx;
  text-align: center;
}

.btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.success-title {
  color: #ffd700;
  font-size: 44rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 25rpx;
  text-shadow: 0 0 20rpx rgba(255, 215, 0, 0.8);
  animation: titleGlow 1s ease-out infinite alternate;
  position: relative;
  z-index: 1;
}

@keyframes titleGlow {
  from { text-shadow: 0 0 20rpx rgba(255, 215, 0, 0.5); }
  to { text-shadow: 0 0 40rpx rgba(255, 215, 0, 1); }
}

.success-beast {
  margin: 20rpx 0 30rpx;
  position: relative;
  z-index: 1;
}

.beast-emoji {
  font-size: 80rpx;
  display: block;
  text-align: center;
  animation: beastAppear 0.5s ease-out;
}

@keyframes beastAppear {
  0% { transform: scale(0) rotate(-180deg); opacity: 0; }
  50% { transform: scale(1.2) rotate(10deg); }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}

.beast-name {
  display: block;
  text-align: center;
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  margin-top: 15rpx;
}

.beast-quality {
  display: block;
  text-align: center;
  font-size: 28rpx;
  font-weight: bold;
  margin-top: 10rpx;
}

.success-btn {
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  border-radius: 50rpx;
  padding: 25rpx 60rpx;
  display: inline-block;
  box-shadow: 0 8rpx 20rpx rgba(255, 215, 0, 0.4);
  position: relative;
  z-index: 1;
  animation: btnPulse 1s ease-out infinite alternate;
}

@keyframes btnPulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}

.explore-section {
  margin-bottom: 20rpx;
}

.explore-card {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2));
  border-radius: 20rpx;
  padding: 25rpx;
  border: 2rpx solid rgba(59, 130, 246, 0.4);
}

.explore-header {
  display: flex;
  align-items: center;
}

.explore-icon {
  font-size: 44rpx;
  margin-right: 15rpx;
}

.explore-info {
  flex: 1;
}

.explore-title {
  display: block;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 5rpx;
}

.explore-status {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
}

.explore-arrow {
  color: rgba(255, 255, 255, 0.5);
  font-size: 40rpx;
}

.explore-progress-list {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx dashed rgba(255, 255, 255, 0.2);
}

.explore-progress-item {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.explore-progress-item:last-child {
  margin-bottom: 0;
}

.progress-beast-icon {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  margin-right: 15rpx;
}

.progress-bar-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.progress-bar {
  flex: 1;
  height: 12rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  border-radius: 6rpx;
  transition: width 1s linear;
}

.progress-time {
  color: rgba(255, 255, 255, 0.7);
  font-size: 22rpx;
  min-width: 120rpx;
  text-align: right;
}

.explore-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.explore-modal-content {
  width: 100%;
  background: linear-gradient(135deg, #1e293b, #0f172a);
  border-radius: 30rpx 30rpx 0 0;
  padding: 30rpx;
  padding-bottom: calc(30rpx + env(safe-area-inset-bottom));
  max-height: 80vh;
  overflow-y: auto;
}

.explore-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.explore-modal-title {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
}

.close-btn {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
}

.section-label {
  display: block;
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
  margin-bottom: 20rpx;
}

.beast-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.beast-item {
  width: calc(25% - 15rpx);
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 15rpx;
  text-align: center;
  border: 2rpx solid transparent;
  position: relative;
  transition: all 0.3s;
}

.beast-item.selected {
  background: rgba(59, 130, 246, 0.3);
  border-color: #3b82f6;
}

.beast-avatar {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin: 0 auto 10rpx;
}

.beast-item .beast-name {
  color: #fff;
  font-size: 22rpx;
  display: block;
}

.selected-mark {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: #22c55e;
  color: #fff;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-beast {
  width: 100%;
  padding: 40rpx;
  text-align: center;
}

.empty-text {
  color: rgba(255, 255, 255, 0.5);
  font-size: 28rpx;
}

.duration-options {
  display: flex;
  gap: 20rpx;
}

.duration-item {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16rpx;
  padding: 20rpx;
  text-align: center;
  border: 2rpx solid transparent;
  transition: all 0.3s;
}

.duration-item.selected {
  background: rgba(59, 130, 246, 0.3);
  border-color: #3b82f6;
}

.duration-name {
  display: block;
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 5rpx;
}

.duration-bonus {
  color: #3b82f6;
  font-size: 22rpx;
}

.explore-tips {
  background: rgba(59, 130, 246, 0.1);
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 30rpx;
}

.tips-title {
  display: block;
  color: #3b82f6;
  font-size: 26rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.tips-content {
  display: block;
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  line-height: 1.8;
}

.explore-actions {
  display: flex;
  gap: 20rpx;
}

.explore-btn {
  flex: 1;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  border-radius: 50rpx;
  padding: 25rpx;
  text-align: center;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.4);
}

.explore-btn .btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}
</style>
