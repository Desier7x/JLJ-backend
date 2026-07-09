<template>
  <view
    class="beast-sprite"
    :class="[floatClass, { 'is-shake': shaking, 'is-capture': capturing }]"
    :style="rootStyle"
    @click="onTap"
  >
    <!-- 脚下光影，增强“立在地面”的立体感 -->
    <view v-if="shadow" class="beast-shadow"></view>
    <image class="beast-img" :src="src" mode="widthFix" />
    <!-- 抓捕成功时的星光点缀 -->
    <view v-if="showSpark" class="spark spark-1">✦</view>
    <view v-if="showSpark" class="spark spark-2">✦</view>
    <view v-if="showSpark" class="spark spark-3">✦</view>
  </view>
</template>

<script>
/**
 * 灵兽精灵组件：给一张静态透明底图，用纯 CSS 让它“活”起来。
 *
 * 三种效果：
 *  - 待机（idle）：常驻的上下浮动 + 轻微呼吸缩放，可选摇摆；
 *  - 点击晃动（shake）：点一下抖一抖，给玩家点击反馈；
 *  - 抓捕（capture）：外部调用 playCapture()，放大旋转 + 星光，用于“收服成功”。
 *
 * 用法（easycom 自动注册，无需 import）：
 *  <beast-sprite src="/static/beasts/beast_01.png" :size="220" anim="float" />
 */
export default {
  name: 'BeastSprite',
  props: {
    // 图片地址（/static 下的绝对路径）
    src: { type: String, required: true },
    // 显示尺寸，单位 rpx
    size: { type: [Number, String], default: 200 },
    // 待机动画类型：float 上下浮动 / breathe 呼吸缩放 / sway 左右摇摆 / none 静止
    anim: { type: String, default: 'float' },
    // 是否显示脚下光影
    shadow: { type: Boolean, default: true },
    // 点击是否触发晃动反馈
    tapToShake: { type: Boolean, default: true },
    // 动画节奏（秒），越大越慢
    duration: { type: [Number, String], default: 3 },
  },
  data() {
    return {
      shaking: false,
      capturing: false,
      showSpark: false,
      _shakeTimer: null,
      _captureTimer: null,
      _sparkTimer: null,
    }
  },
  computed: {
    floatClass() {
      return 'anim-' + this.anim
    },
    rootStyle() {
      return {
        width: this.size + 'rpx',
        height: this.size + 'rpx',
        '--beast-dur': this.duration + 's',
      }
    },
  },
  methods: {
    onTap() {
      this.$emit('tap')
      if (this.tapToShake) {
        this.playShake()
      }
    },
    // 播放一次晃动
    playShake() {
      this.shaking = false
      // 强制下一帧再置 true，保证同一只可以连续点击重播
      this.$nextTick(() => {
        this.shaking = true
        clearTimeout(this._shakeTimer)
        this._shakeTimer = setTimeout(() => {
          this.shaking = false
        }, 500)
      })
    },
    // 播放一次抓捕收服动画
    playCapture() {
      this.capturing = true
      this.showSpark = true
      clearTimeout(this._captureTimer)
      clearTimeout(this._sparkTimer)
      this._captureTimer = setTimeout(() => {
        this.capturing = false
      }, 700)
      this._sparkTimer = setTimeout(() => {
        this.showSpark = false
      }, 900)
    },
  },
  beforeUnmount() {
    clearTimeout(this._shakeTimer)
    clearTimeout(this._captureTimer)
    clearTimeout(this._sparkTimer)
  },
}
</script>

<style scoped>
.beast-sprite {
  position: relative;
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
}

.beast-img {
  width: 100%;
  height: auto;
  /* 让图片本身也参与动画（浮动作用在整个容器上，这里主要承载滤镜） */
  filter: drop-shadow(0 6rpx 8rpx rgba(0, 0, 0, 0.25));
  will-change: transform;
}

/* 脚下光影 */
.beast-shadow {
  position: absolute;
  bottom: -6rpx;
  left: 50%;
  width: 55%;
  height: 18rpx;
  background: rgba(0, 0, 0, 0.28);
  border-radius: 50%;
  transform: translateX(-50%);
  filter: blur(4rpx);
  z-index: -1;
  animation: shadow-pulse var(--beast-dur, 3s) ease-in-out infinite;
}

/* ===== 待机动画 ===== */
.anim-float {
  animation: float var(--beast-dur, 3s) ease-in-out infinite;
}
.anim-breathe {
  animation: breathe var(--beast-dur, 3s) ease-in-out infinite;
}
.anim-sway {
  animation: sway var(--beast-dur, 3s) ease-in-out infinite;
  transform-origin: bottom center;
}
.anim-none {
  animation: none;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-14rpx);
  }
}

@keyframes breathe {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.06);
  }
}

@keyframes sway {
  0%,
  100% {
    transform: rotate(-4deg);
  }
  50% {
    transform: rotate(4deg);
  }
}

@keyframes shadow-pulse {
  0%,
  100% {
    transform: translateX(-50%) scale(1);
    opacity: 0.28;
  }
  50% {
    transform: translateX(-50%) scale(0.8);
    opacity: 0.18;
  }
}

/* ===== 点击晃动 ===== */
.is-shake {
  animation: shake 0.5s ease-in-out;
}
@keyframes shake {
  0%,
  100% {
    transform: rotate(0) scale(1);
  }
  15% {
    transform: rotate(-8deg) scale(1.05);
  }
  30% {
    transform: rotate(7deg) scale(1.05);
  }
  45% {
    transform: rotate(-6deg) scale(1.03);
  }
  60% {
    transform: rotate(5deg) scale(1.02);
  }
  75% {
    transform: rotate(-3deg) scale(1.01);
  }
}

/* ===== 抓捕收服 ===== */
.is-capture {
  animation: capture 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes capture {
  0% {
    transform: scale(1) rotate(0);
  }
  40% {
    transform: scale(1.35) rotate(10deg);
  }
  70% {
    transform: scale(0.9) rotate(-6deg);
  }
  100% {
    transform: scale(1) rotate(0);
  }
}

/* 星光 */
.spark {
  position: absolute;
  color: #ffe36e;
  font-size: 36rpx;
  text-shadow: 0 0 10rpx #fff;
  animation: spark-pop 0.9s ease-out forwards;
  pointer-events: none;
}
.spark-1 {
  top: 6%;
  left: 12%;
  animation-delay: 0.05s;
}
.spark-2 {
  top: 18%;
  right: 8%;
  font-size: 44rpx;
  animation-delay: 0.15s;
}
.spark-3 {
  bottom: 20%;
  left: 20%;
  font-size: 28rpx;
  animation-delay: 0.25s;
}
@keyframes spark-pop {
  0% {
    transform: scale(0) rotate(0);
    opacity: 0;
  }
  40% {
    transform: scale(1.2) rotate(45deg);
    opacity: 1;
  }
  100% {
    transform: scale(0.6) rotate(90deg);
    opacity: 0;
  }
}
</style>
