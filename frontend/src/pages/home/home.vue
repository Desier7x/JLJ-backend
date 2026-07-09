<template>
  <view>
    <view class="container">
      <view class="header">
        <text class="title">🏠 家园</text>
        <view class="essence-info">
          <text class="essence-icon">✨</text>
          <text class="essence-value">{{ userInfo.essence || 0 }}</text>
        </view>
      </view>

      <view class="house-section" @click="openMeditation">
        <view class="house-card">
          <view class="house-icon">🏚️</view>
          <view class="house-info">
            <text class="house-title">茅草屋</text>
            <view class="house-status">
              <text v-if="meditatingBeast">{{ meditatingBeast.name }} 修炼中</text>
              <text v-else>点击修炼</text>
            </view>
          </view>
          <view class="house-progress" v-if="meditatingBeast">
            <view class="progress-bar-small">
              <view class="progress-fill-small" :style="{ width: meditationProgress + '%' }"></view>
            </view>
            <text class="progress-text">{{ meditationProgress }}%</text>
          </view>
        </view>
      </view>

      <view class="garden-section">
        <text class="section-title">🌱 种植园</text>
        <view class="plot-grid">
          <view v-for="(plot, index) in plots" :key="index" class="plot-item" @click="interactPlot(index)">
            <view class="plot-content">
              <view class="plant-icon" v-if="plot.plant && plot.plant.type">
                <text class="plant-emoji">{{ getPlantEmoji(plot.plant.type) }}</text>
              </view>
              <view class="empty-plot" v-else>
                <text class="empty-icon">+</text>
              </view>
              <view class="plot-status">
                <text class="status-text">{{ getStatusText(plot.status) }}</text>
              </view>
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: getProgress(plot.status) + '%' }"></view>
              </view>
            </view>
            <view class="plot-actions" v-if="plot.plant">
              <view class="action-btn harvest-btn" @click.stop="harvestPlant(index)" v-if="plot.status === 'mature'">
                <text>收获</text>
              </view>
              <view class="action-btn wither-btn" @click.stop="harvestPlant(index)" v-if="plot.status === 'withered'">
                <text>获取种子</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="seed-section">
        <text class="section-title">🫘 种子背包</text>
        <view class="seed-list">
          <view v-for="item in seeds" :key="item.type" class="seed-item">
            <text class="seed-emoji">{{ getPlantEmoji(item.type) }}</text>
            <text class="seed-name">{{ getPlantName(item.type) }}</text>
            <text class="seed-count">x{{ item.count }}</text>
          </view>
          <view class="seed-item empty" v-if="seeds.length === 0">
            <text class="empty-text">暂无种子</text>
          </view>
        </view>
      </view>

      <view class="action-bar">
        <view class="action-btn primary" @click="openShop">
          <text>🏪 商店</text>
        </view>
        <view class="action-btn secondary" @click="refreshPlots">
          <text>🔄 刷新</text>
        </view>
        <view class="action-btn warning" @click="resetGarden">
          <text>🔁 重置</text>
        </view>
        <view class="action-btn debug" @click="showDebugInfo">
          <text>🔍 调试</text>
        </view>
      </view>
    </view>

    <view class="modal-overlay" v-if="showSeedModal" @click="closeSeedModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">选择种子</text>
          <view class="modal-close" @click="closeSeedModal">✕</view>
        </view>
        <view class="modal-body">
          <view v-for="item in availableSeeds" :key="item.type" class="seed-option" @click="plantSeed(item.type)">
            <text class="option-emoji">{{ getPlantEmoji(item.type) }}</text>
            <view class="option-info">
              <text class="option-name">{{ getPlantName(item.type) }}</text>
              <text class="option-desc">{{ getPlantDesc(item.type) }}</text>
            </view>
            <text class="option-count">{{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="modal-overlay" v-if="showMeditationModal" @click="closeMeditationModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">选择灵兽修炼</text>
          <view class="modal-close" @click="closeMeditationModal">✕</view>
        </view>
        <view class="modal-body">
          <view v-if="myBeasts.length === 0" class="empty-state">
            <text class="empty-icon">🐉</text>
            <text class="empty-text">暂无灵兽，先去抓捕吧！</text>
          </view>
          <view v-else>
            <view v-for="item in myBeasts" :key="item.uid" class="beast-option" @click="startMeditation(item.uid)">
              <view class="beast-option-icon">{{ item.icon }}</view>
              <view class="beast-option-info">
                <text class="beast-option-name">{{ item.name }}</text>
                <text class="beast-option-level">Lv.{{ item.level }}</text>
              </view>
              <text class="beast-option-exp">{{ item.exp }}/{{ item.level * 50 }} EXP</text>
            </view>
          </view>
          <view v-if="meditatingBeast" class="current-meditation">
            <text class="meditation-hint">当前修炼: {{ meditatingBeast.name }}</text>
            <view class="meditation-progress-bar">
              <view class="meditation-progress-fill" :style="{ width: meditationProgress + '%' }"></view>
            </view>
            <view class="meditation-actions">
              <view class="action-btn cancel" @click="cancelMeditation">
                <text>取消修炼</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'

const plantTypes = {
  lingcao: { emoji: '🌿', name: '灵草', description: '普通灵草，生长周期短' },
  lingzhi: { emoji: '🍄', name: '灵芝', description: '珍贵药材，灵气浓郁' },
  xianhua: { emoji: '🌸', name: '仙花', description: '仙界奇花，稀有珍贵' },
}

const plantRewards = {
  seed: 30,
  growing: 50,
  mature: 100,
  withered: 'seed',
}

const MEDITATION_DURATION = 60000
const MEDITATION_EXP_REWARD = 20

export default {
  data() {
    return {
      plots: [],
      seeds: [],
      showSeedModal: false,
      selectedPlotIndex: -1,
      availableSeeds: [],
      showMeditationModal: false,
      meditatingBeast: null,
      meditationProgress: 0,
      myBeasts: [],
    }
  },
  computed: {
    userInfo() {
      return useGameStore().userInfo || { essence: 0 }
    },
  },
  onLoad() {
    this.loadData()
  },
  onShow() {
    this.loadData()
  },
  onUnload() {
    if (this.meditationTimer) {
      clearInterval(this.meditationTimer)
      this.meditationTimer = null
    }
  },
  methods: {
    loadData() {
      let plots = this.loadPlots()
      let seeds = this.loadSeeds()

      if (!plots || plots.length !== 4) {
        plots = [
          { plant: null, status: 'empty', plantedTime: 0 },
          { plant: null, status: 'empty', plantedTime: 0 },
          { plant: null, status: 'empty', plantedTime: 0 },
          { plant: null, status: 'empty', plantedTime: 0 },
        ]
        this.plots = plots
        this.savePlots()
      }
      if (!seeds || seeds.length === 0) {
        seeds = [
          { type: 'lingcao', count: 5 },
          { type: 'lingzhi', count: 2 },
        ]
        this.seeds = seeds
        this.saveSeeds()
      }

      this.plots = plots
      this.seeds = seeds
      this.loadMeditationData()
    },

    loadPlots() {
      const saved = uni.getStorageSync('garden_plots')
      if (saved) return JSON.parse(saved)
      return [
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 },
        { plant: null, status: 'empty', plantedTime: 0 },
      ]
    },

    loadSeeds() {
      const saved = uni.getStorageSync('garden_seeds')
      if (saved) return JSON.parse(saved)
      return [
        { type: 'lingcao', count: 5 },
        { type: 'lingzhi', count: 2 },
      ]
    },

    savePlots() {
      uni.setStorageSync('garden_plots', JSON.stringify(this.plots))
    },

    saveSeeds() {
      uni.setStorageSync('garden_seeds', JSON.stringify(this.seeds))
    },

    updateEssence(amount) {
      const game = useGameStore()
      const userInfo = game.userInfo
      if (!userInfo) {
        game.saveUserData({ essence: amount })
      } else {
        userInfo.essence = (userInfo.essence || 0) + amount
        game.saveUserData(userInfo)
      }
    },

    interactPlot(index) {
      const plot = this.plots[index]
      if (plot.status === 'empty') {
        this.selectedPlotIndex = index
        this.showSeedModal = true
        this.availableSeeds = this.seeds.filter((s) => s.count > 0)
      }
    },

    closeSeedModal() {
      this.showSeedModal = false
      this.selectedPlotIndex = -1
    },

    resetGarden() {
      uni.removeStorageSync('garden_plots')
      uni.removeStorageSync('garden_seeds')
      this.loadData()
      uni.showToast({ title: '数据已重置', icon: 'success' })
    },

    showDebugInfo() {
      const plotsInfo = this.plots.map((p, i) => `${i}: ${p.plant ? p.plant.type : '空'} - ${p.status}`).join('\n')
      uni.showModal({
        title: '调试信息',
        content: `种植槽状态:\n${plotsInfo}\n\n种子: ${JSON.stringify(this.seeds)}`,
        showCancel: false,
      })
    },

    plantSeed(type) {
      const plotIndex = this.selectedPlotIndex
      if (plotIndex === -1) {
        uni.showToast({ title: '请选择种植槽', icon: 'none' })
        return
      }
      const seeds = [...this.seeds]
      const seedIndex = seeds.findIndex((s) => s.type === type)
      if (seedIndex === -1 || seeds[seedIndex].count <= 0) {
        uni.showToast({ title: '种子不足', icon: 'none' })
        return
      }
      seeds[seedIndex].count--
      if (seeds[seedIndex].count === 0) {
        seeds.splice(seedIndex, 1)
      }
      const plots = [...this.plots]
      plots[plotIndex] = { plant: { type }, status: 'seed', plantedTime: Date.now() }
      this.closeSeedModal()
      setTimeout(() => {
        this.plots = plots
        this.seeds = seeds
        this.savePlots()
        this.saveSeeds()
        setTimeout(() => {
          uni.showToast({ title: '🌱 种植成功', icon: 'success' })
        }, 100)
      }, 50)
    },

    harvestPlant(index) {
      const plot = this.plots[index]
      if (!plot.plant) return
      const reward = plantRewards[plot.status]
      if (plot.status === 'withered') {
        const seeds = [...this.seeds]
        const existingSeed = seeds.find((s) => s.type === plot.plant.type)
        if (existingSeed) {
          existingSeed.count++
        } else {
          seeds.push({ type: plot.plant.type, count: 1 })
        }
        this.seeds = seeds
        this.saveSeeds()
        uni.showToast({ title: '获得种子', icon: 'success' })
      } else {
        this.updateEssence(reward)
        uni.showToast({ title: `获得 ${reward} 灵气`, icon: 'success' })
      }
      const plots = [...this.plots]
      plots[index] = { plant: null, status: 'empty', plantedTime: 0 }
      this.plots = plots
      this.savePlots()
    },

    refreshPlots() {
      const now = Date.now()
      const dayMs = 24 * 60 * 60 * 1000
      let changed = false
      const plots = this.plots.map((plot) => {
        if (!plot.plant || plot.status === 'empty') return plot
        const elapsedDays = Math.floor((now - plot.plantedTime) / dayMs)
        let newStatus = plot.status
        if (elapsedDays >= 3) {
          newStatus = 'withered'
        } else if (elapsedDays >= 2) {
          newStatus = 'mature'
        } else if (elapsedDays >= 1) {
          newStatus = 'growing'
        } else {
          newStatus = 'seed'
        }
        if (newStatus !== plot.status) changed = true
        return { ...plot, status: newStatus }
      })
      if (changed) {
        this.plots = plots
        this.savePlots()
        uni.showToast({ title: '状态已更新', icon: 'success' })
      } else {
        uni.showToast({ title: '暂无变化', icon: 'none' })
      }
    },

    openShop() {
      uni.showModal({
        title: '商店',
        content: '灵草种子：10银票\n灵芝种子：30银票\n仙花种子：50银票',
        confirmText: '购买灵草',
        confirmColor: '#4ade80',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            this.buySeed('lingcao', 10)
          }
        },
      })
    },

    buySeed(type, cost) {
      const game = useGameStore()
      const userInfo = game.userInfo
      if (!userInfo || (userInfo.silver || 0) < cost) {
        uni.showToast({ title: '银票不足', icon: 'none' })
        return
      }
      userInfo.silver -= cost
      game.saveUserData(userInfo)
      const seeds = [...this.seeds]
      const existingSeed = seeds.find((s) => s.type === type)
      if (existingSeed) {
        existingSeed.count++
      } else {
        seeds.push({ type, count: 1 })
      }
      this.seeds = seeds
      this.saveSeeds()
      uni.showToast({ title: '购买成功', icon: 'success' })
    },

    getPlantEmoji(type) {
      return (plantTypes[type] && plantTypes[type].emoji) || '🌱'
    },

    getPlantName(type) {
      return (plantTypes[type] && plantTypes[type].name) || '未知植物'
    },

    getPlantDesc(type) {
      return (plantTypes[type] && plantTypes[type].description) || ''
    },

    getStatusText(status) {
      const statusMap = { empty: '空地', seed: '种子期', growing: '生长期', mature: '成熟期', withered: '枯萎期' }
      return statusMap[status] || status
    },

    getProgress(status) {
      const progressMap = { empty: 0, seed: 25, growing: 50, mature: 100, withered: 100 }
      return progressMap[status] || 0
    },

    loadMeditationData() {
      const saved = uni.getStorageSync('meditation_data')
      if (saved) {
        const data = JSON.parse(saved)
        const now = Date.now()
        if (data.beast && data.startTime) {
          const elapsed = now - data.startTime
          const progress = Math.min(100, (elapsed / MEDITATION_DURATION) * 100)
          if (elapsed >= MEDITATION_DURATION) {
            this.completeMeditation(data.beast)
          } else {
            this.meditatingBeast = data.beast
            this.meditationProgress = progress
            this.startMeditationTimer(elapsed)
          }
        }
      }
    },

    saveMeditationData(beast) {
      uni.setStorageSync('meditation_data', JSON.stringify({ beast, startTime: Date.now() }))
    },

    clearMeditationData() {
      uni.removeStorageSync('meditation_data')
    },

    openMeditation() {
      this.myBeasts = useGameStore().beasts || []
      this.showMeditationModal = true
    },

    closeMeditationModal() {
      this.showMeditationModal = false
    },

    startMeditation(uid) {
      const beast = useGameStore().beasts.find((b) => b.uid === uid)
      if (!beast) {
        uni.showToast({ title: '灵兽不存在', icon: 'none' })
        return
      }
      if (this.meditatingBeast) {
        uni.showToast({ title: '已有灵兽在修炼中', icon: 'none' })
        return
      }
      this.meditatingBeast = beast
      this.meditationProgress = 0
      this.showMeditationModal = false
      this.saveMeditationData(beast)
      this.startMeditationTimer(0)
      uni.showToast({ title: `${beast.name} 开始修炼`, icon: 'success' })
    },

    startMeditationTimer(elapsed) {
      if (this.meditationTimer) {
        clearInterval(this.meditationTimer)
      }
      const startTime = Date.now() - elapsed
      this.meditationTimer = setInterval(() => {
        const now = Date.now()
        const elapsedMs = now - startTime
        const progress = Math.min(100, (elapsedMs / MEDITATION_DURATION) * 100)
        this.meditationProgress = progress
        if (elapsedMs >= MEDITATION_DURATION) {
          this.completeMeditation(this.meditatingBeast)
        }
      }, 1000)
    },

    completeMeditation(beast) {
      if (this.meditationTimer) {
        clearInterval(this.meditationTimer)
        this.meditationTimer = null
      }
      this.clearMeditationData()
      const game = useGameStore()
      const beastIndex = game.beasts.findIndex((b) => b.uid === beast.uid)
      if (beastIndex !== -1) {
        game.beasts[beastIndex].exp += MEDITATION_EXP_REWARD
        const beastData = game.beasts[beastIndex]
        const expNeeded = beastData.level * 50
        if (beastData.exp >= expNeeded) {
          beastData.level++
          beastData.exp -= expNeeded
          beastData.maxHp += 10
          beastData.stats.attack += 3
          beastData.stats.defense += 2
          uni.showToast({ title: `${beast.name} 升级到 ${beastData.level} 级！`, icon: 'success' })
        } else {
          uni.showToast({ title: `${beast.name} 获得 ${MEDITATION_EXP_REWARD} 经验`, icon: 'success' })
        }
        game.saveBeastsData()
      }
      this.meditatingBeast = null
      this.meditationProgress = 0
    },

    cancelMeditation() {
      if (this.meditationTimer) {
        clearInterval(this.meditationTimer)
        this.meditationTimer = null
      }
      this.clearMeditationData()
      uni.showToast({ title: `${this.meditatingBeast.name} 停止修炼`, icon: 'none' })
      this.meditatingBeast = null
      this.meditationProgress = 0
      this.showMeditationModal = false
    },
  },
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 20rpx;
  padding-bottom: 160rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  margin-bottom: 30rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #fff;
}

.essence-info {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  padding: 15rpx 25rpx;
  border-radius: 30rpx;
}

.essence-icon {
  font-size: 32rpx;
  margin-right: 10rpx;
}

.essence-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #fff;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 20rpx;
  display: block;
}

.plot-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.plot-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 20rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.2);
}

.plot-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.plant-icon {
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15rpx;
}

.plant-emoji {
  font-size: 48rpx;
}

.empty-plot {
  width: 100rpx;
  height: 100rpx;
  border: 2rpx dashed rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15rpx;
}

.empty-icon {
  font-size: 48rpx;
  color: rgba(255, 255, 255, 0.3);
}

.status-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10rpx;
}

.progress-bar {
  width: 100%;
  height: 10rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  border-radius: 5rpx;
  transition: width 0.3s;
}

.plot-actions {
  margin-top: 20rpx;
  display: flex;
  justify-content: center;
}

.action-btn {
  padding: 15rpx 30rpx;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #fff;
  margin-right: 15rpx;
}

.action-btn:last-child {
  margin-right: 0;
}

.action-btn.harvest-btn {
  background: linear-gradient(135deg, #4ade80, #22c55e);
}

.action-btn.wither-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.action-btn.primary {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
}

.action-btn.warning {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.action-btn.debug {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.seed-section {
  margin-bottom: 30rpx;
}

.seed-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.seed-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 150rpx;
}

.seed-item.empty {
  min-width: 100%;
}

.seed-emoji {
  font-size: 40rpx;
  margin-bottom: 10rpx;
}

.seed-name {
  font-size: 24rpx;
  color: #fff;
  margin-bottom: 5rpx;
}

.seed-count {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.5);
}

.empty-text {
  color: rgba(255, 255, 255, 0.3);
  font-size: 28rpx;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 30rpx;
  padding: 30rpx;
  background: rgba(0, 0, 0, 0.8);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  width: 80%;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 20rpx;
  padding: 30rpx;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
}

.modal-close {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.5);
  padding: 10rpx;
}

.modal-body {
  max-height: 500rpx;
  overflow-y: auto;
}

.seed-option {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15rpx;
  margin-bottom: 15rpx;
}

.option-emoji {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.option-info {
  flex: 1;
}

.option-name {
  font-size: 28rpx;
  color: #fff;
  display: block;
  margin-bottom: 5rpx;
}

.option-desc {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.5);
}

.option-count {
  font-size: 26rpx;
  color: #4ade80;
}

.house-section {
  margin-bottom: 30rpx;
}

.house-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(139, 90, 43, 0.4), rgba(101, 67, 33, 0.4));
  border-radius: 20rpx;
  padding: 30rpx;
  border: 2rpx solid rgba(139, 90, 43, 0.5);
}

.house-icon {
  font-size: 64rpx;
  margin-right: 25rpx;
}

.house-info {
  flex: 1;
}

.house-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
  display: block;
  margin-bottom: 8rpx;
}

.house-status {
  font-size: 26rpx;
  color: #ffd700;
}

.house-progress {
  display: flex;
  align-items: center;
  gap: 15rpx;
}

.progress-bar-small {
  width: 120rpx;
  height: 12rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill-small {
  height: 100%;
  background: linear-gradient(90deg, #ffd700, #ff6b6b);
  border-radius: 6rpx;
  transition: width 0.3s;
}

.progress-text {
  font-size: 24rpx;
  color: #ffd700;
}

.beast-option {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15rpx;
  margin-bottom: 15rpx;
}

.beast-option-icon {
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin-right: 20rpx;
}

.beast-option-info {
  flex: 1;
}

.beast-option-name {
  font-size: 28rpx;
  color: #fff;
  font-weight: bold;
  display: block;
  margin-bottom: 5rpx;
}

.beast-option-level {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.5);
}

.beast-option-exp {
  font-size: 24rpx;
  color: #4ade80;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx;
}

.empty-state .empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-state .empty-text {
  color: rgba(255, 255, 255, 0.5);
  font-size: 28rpx;
}

.current-meditation {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.meditation-hint {
  font-size: 26rpx;
  color: #ffd700;
  display: block;
  margin-bottom: 15rpx;
}

.meditation-progress-bar {
  width: 100%;
  height: 15rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.meditation-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffd700, #ff6b6b);
  border-radius: 8rpx;
  transition: width 0.3s;
}

.meditation-actions {
  display: flex;
  justify-content: center;
}

.action-btn.cancel {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
</style>
