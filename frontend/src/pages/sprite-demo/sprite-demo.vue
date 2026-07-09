<template>
  <view class="container">
    <view class="intro">
      <text class="intro-title">灵兽动画演示</text>
      <text class="intro-desc">静态图 + CSS 动画。上方可切换待机效果、模拟抓捕；下方每只点一下都会晃动。</text>
    </view>

    <!-- 主角展示区 -->
    <view class="stage">
      <beast-sprite ref="hero" :src="heroSrc" :size="300" :anim="animType" />
    </view>

    <!-- 待机动画切换 -->
    <view class="panel">
      <text class="panel-label">待机动画</text>
      <view class="btn-row">
        <view
          v-for="opt in animOptions"
          :key="opt.value"
          class="chip"
          :class="{ active: animType === opt.value }"
          @click="animType = opt.value"
        >
          {{ opt.label }}
        </view>
      </view>
    </view>

    <!-- 操作 -->
    <view class="panel">
      <text class="panel-label">操作</text>
      <view class="btn-row">
        <view class="action-btn" @click="nextHero">换一只</view>
        <view class="action-btn primary" @click="doCapture">模拟抓捕 ✦</view>
      </view>
    </view>

    <!-- 全部灵兽网格 -->
    <view class="panel">
      <text class="panel-label">全部灵兽（点击晃动 · 共 {{ beastList.length }} 只）</text>
      <view class="grid">
        <view class="grid-cell" v-for="src in beastList" :key="src" @click="pickHero(src)">
          <beast-sprite :src="src" :size="120" anim="float" :duration="2.4" />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      animType: 'float',
      animOptions: [
        { label: '浮动', value: 'float' },
        { label: '呼吸', value: 'breathe' },
        { label: '摇摆', value: 'sway' },
        { label: '静止', value: 'none' },
      ],
      heroSrc: '/static/beasts/beast_01.png',
    }
  },
  computed: {
    beastList() {
      const list = []
      for (let i = 1; i <= 70; i++) {
        list.push('/static/beasts/beast_' + String(i).padStart(2, '0') + '.png')
      }
      return list
    },
  },
  methods: {
    pickHero(src) {
      this.heroSrc = src
      uni.pageScrollTo({ scrollTop: 0, duration: 200 })
    },
    nextHero() {
      const idx = this.beastList.indexOf(this.heroSrc)
      const next = (idx + 1) % this.beastList.length
      this.heroSrc = this.beastList[next]
    },
    doCapture() {
      this.$refs.hero && this.$refs.hero.playCapture()
    },
  },
}
</script>

<style scoped>
.container {
  padding: 30rpx;
}

.intro {
  margin-bottom: 20rpx;
}
.intro-title {
  color: #fff;
  font-size: 40rpx;
  font-weight: bold;
  display: block;
}
.intro-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 26rpx;
  line-height: 1.5;
  margin-top: 10rpx;
  display: block;
}

.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400rpx;
  margin: 20rpx 0;
  background: radial-gradient(circle at 50% 40%, rgba(102, 126, 234, 0.35), rgba(0, 0, 0, 0) 70%);
  border-radius: 24rpx;
}

.panel {
  margin-top: 30rpx;
}
.panel-label {
  color: #ffd700;
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 16rpx;
}

.btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.chip {
  padding: 14rpx 30rpx;
  border-radius: 30rpx;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.1);
  border: 1rpx solid rgba(255, 255, 255, 0.15);
}
.chip.active {
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: transparent;
}

.action-btn {
  flex: 1;
  text-align: center;
  padding: 22rpx 0;
  border-radius: 16rpx;
  font-size: 30rpx;
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
  border: 1rpx solid rgba(255, 255, 255, 0.15);
}
.action-btn.primary {
  background: linear-gradient(135deg, #f093fb, #f5576c);
  border-color: transparent;
  font-weight: bold;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}
.grid-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200rpx;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 16rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}
</style>
