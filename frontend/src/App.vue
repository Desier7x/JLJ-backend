<script>
import { useGameStore } from './stores/game'
import { CLOUD, USE_CLOUD } from './utils/config'

export default {
  onLaunch: function () {
    // #ifdef MP-WEIXIN
    // 初始化微信云开发环境，callContainer 调云托管前必须先 init
    if (USE_CLOUD && wx.cloud && typeof wx.cloud.init === 'function') {
      wx.cloud.init({ env: CLOUD.env, traceUser: true })
    }
    // #endif
    const game = useGameStore()
    game.initFromStorage()
  },
  onShow: function () {
    const game = useGameStore()
    game.loadUserData()
  },
  onHide: function () {},
}
</script>

<style>
/* 全局样式（迁移自原 app.wxss） */
page {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  min-height: 100vh;
  font-family: 'Microsoft YaHei', sans-serif;
}

.container {
  padding: 20rpx;
  min-height: 100vh;
}

.card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  backdrop-filter: blur(10px);
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.title {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.subtitle {
  color: rgba(255, 255, 255, 0.7);
  font-size: 28rpx;
  margin-bottom: 15rpx;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 50rpx;
  padding: 25rpx 50rpx;
  font-size: 32rpx;
  text-align: center;
  margin-top: 20rpx;
  box-shadow: 0 8rpx 30rpx rgba(102, 126, 234, 0.4);
}

.btn-primary:active {
  transform: scale(0.95);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1rpx solid rgba(255, 255, 255, 0.3);
  border-radius: 50rpx;
  padding: 25rpx 50rpx;
  font-size: 32rpx;
  text-align: center;
  margin-top: 20rpx;
}

.beast-card {
  display: flex;
  align-items: center;
  padding: 25rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  margin-bottom: 15rpx;
}

.beast-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  margin-right: 25rpx;
}

.beast-info {
  flex: 1;
}

.beast-name {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.beast-level {
  color: #ffd700;
  font-size: 24rpx;
  margin-top: 5rpx;
}

.stat-bar {
  height: 12rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6rpx;
  margin-top: 10rpx;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  background: linear-gradient(90deg, #11998e, #38ef7d);
  border-radius: 6rpx;
}

.modal {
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

.modal-content {
  width: 600rpx;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 30rpx;
  padding: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.text-center {
  text-align: center;
}

.text-white {
  color: #fff;
}

.text-gold {
  color: #ffd700;
}

.text-green {
  color: #38ef7d;
}

.text-red {
  color: #ff6b6b;
}

.flex {
  display: flex;
}

.flex-wrap {
  flex-wrap: wrap;
}

.justify-center {
  justify-content: center;
}

.gap-20 {
  gap: 20rpx;
}

.mt-20 {
  margin-top: 20rpx;
}

.animate-pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.animate-shake {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10rpx); }
  75% { transform: translateX(10rpx); }
}

.animate-bounce {
  animation: bounce 0.5s ease-out;
}

@keyframes bounce {
  0% { transform: translateY(0); }
  50% { transform: translateY(-20rpx); }
  100% { transform: translateY(0); }
}
</style>
