// 本地存储封装，键名与旧微信小程序保持一致，保证老用户数据不丢

export const KEYS = {
  TOKEN: 'token',
  OPENID: 'openid',
  BEAST_DATA: 'beastData',
  GARDEN_PLOTS: 'garden_plots',
  GARDEN_SEEDS: 'garden_seeds',
  MEDITATION: 'meditation_data',
  GAME_STATS: 'gameStats',
}

export function getStorage(key, defaultValue = null) {
  try {
    const val = uni.getStorageSync(key)
    return val === '' || val === undefined ? defaultValue : val
  } catch (e) {
    return defaultValue
  }
}

export function setStorage(key, value) {
  try {
    uni.setStorageSync(key, value)
  } catch (e) {
    console.error('setStorage 失败', key, e)
  }
}

export function removeStorage(key) {
  try {
    uni.removeStorageSync(key)
  } catch (e) {
    console.error('removeStorage 失败', key, e)
  }
}
