<template>
  <view class="container">
    <view class="login-header">
      <view class="logo-area">
        <text class="logo-icon">🐉</text>
        <text class="logo-title">灵兽传说</text>
        <text class="logo-subtitle">踏上驯兽师的冒险之旅</text>
      </view>
    </view>

    <view class="login-form">
      <view class="form-item">
        <text class="form-label">驯兽师名称</text>
        <input class="form-input" placeholder="请输入你的名称" placeholder-class="input-placeholder"
               v-model="nickname" />
      </view>

      <view class="avatar-section">
        <text class="form-label">选择头像</text>
        <view class="avatar-grid">
          <view v-for="(item, index) in avatarList" :key="index"
                class="avatar-item" :class="{ selected: selectedAvatar === index }"
                @click="selectAvatar(index)">
            <text class="avatar-icon">{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="agreement">
        <label class="agreement-label" @click="toggleAgree">
          <checkbox value="agree" :checked="agreed" color="#667eea" />
          <text class="agreement-text">我已阅读并同意</text>
          <text class="agreement-link" @click.stop="showAgreement">《用户协议》</text>
        </label>
      </view>

      <view class="login-btn" :class="{ disabled: !canLogin }" @click="handleLogin">
        <text class="btn-text">{{ loginText }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { useGameStore } from '../../stores/game'
import { login, getProfile } from '../../utils/api'

export default {
  data() {
    return {
      nickname: '',
      selectedAvatar: 0,
      agreed: false,
      avatarList: ['🐉', '🦅', '🐲', '🦄', '🐺', '🦊', '🐻', '🐰'],
      loading: false,
    }
  },
  computed: {
    canLogin() {
      return this.nickname.trim().length > 0 && this.agreed
    },
    loginText() {
      return this.canLogin ? '授权登录' : '请完善信息'
    },
  },
  onLoad() {
    this.checkLoginStatus()
  },
  methods: {
    // 已有 token 则尝试拉取资料，成功直接进首页
    async checkLoginStatus() {
      const game = useGameStore()
      if (!game.token) return
      try {
        const user = await getProfile()
        game.setAuth(game.token, user)
        uni.switchTab({ url: '/pages/index/index' })
      } catch (e) {
        // token 失效或后端不可用，停留登录页
      }
    },

    selectAvatar(index) {
      this.selectedAvatar = index
    },

    toggleAgree() {
      this.agreed = !this.agreed
    },

    showAgreement() {
      uni.showModal({
        title: '用户协议',
        content: '1. 本游戏仅供娱乐使用\n2. 请保护好个人账号信息\n3. 游戏内虚拟财产不具有真实价值\n4. 请遵守当地法律法规\n5. 尊重其他玩家，友好游戏',
        showCancel: false,
        confirmText: '我知道了',
      })
    },

    async handleLogin() {
      if (!this.canLogin || this.loading) return
      this.loading = true
      uni.showLoading({ title: '登录中...', mask: true })

      const game = useGameStore()
      const localId = game.getOpenId()
      const nickname = this.nickname.trim() || '驯兽师'
      const avatar = this.avatarList[this.selectedAvatar]

      try {
        const res = await login({ localId, nickname, avatar })
        game.setAuth(res.token, res.user)
        uni.hideLoading()
        uni.showToast({ title: '登录成功', icon: 'success', duration: 1200 })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 1200)
      } catch (e) {
        uni.hideLoading()
        uni.showModal({
          title: '登录失败',
          content: (e && e.message ? e.message : '无法连接服务器') + '\n请确认后端服务已启动',
          showCancel: false,
        })
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 60rpx 40rpx;
}

.login-header {
  text-align: center;
  margin-bottom: 80rpx;
  padding-top: 100rpx;
}

.logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo-icon {
  font-size: 120rpx;
  display: block;
  margin-bottom: 30rpx;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20rpx); }
}

.logo-title {
  color: #fff;
  font-size: 56rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 15rpx;
}

.logo-subtitle {
  color: rgba(255, 255, 255, 0.6);
  font-size: 28rpx;
  display: block;
}

.login-form {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 30rpx;
  padding: 40rpx;
  backdrop-filter: blur(10px);
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
  display: block;
  margin-bottom: 15rpx;
}

.form-input {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  padding: 25rpx;
  color: #fff;
  font-size: 30rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.input-placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.avatar-section {
  margin-bottom: 30rpx;
}

.avatar-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.avatar-item {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid transparent;
  margin: 0 auto;
}

.avatar-item.selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.3);
}

.avatar-icon {
  font-size: 60rpx;
}

.agreement {
  margin-bottom: 40rpx;
}

.agreement-label {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.agreement-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  margin-left: 10rpx;
}

.agreement-link {
  color: #667eea;
  font-size: 24rpx;
  margin-left: 5rpx;
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50rpx;
  padding: 25rpx;
  text-align: center;
  box-shadow: 0 8rpx 30rpx rgba(102, 126, 234, 0.4);
}

.login-btn.disabled {
  background: rgba(255, 255, 255, 0.2);
  box-shadow: none;
}

.btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}
</style>
