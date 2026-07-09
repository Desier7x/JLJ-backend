// 业务接口封装
import { get, post, put } from './request'

/**
 * 登录（不存在自动注册），返回 { token, user }
 * @param {{ localId?: string, code?: string, nickname?: string, avatar?: string }} params
 */
export function login(params) {
  return post('/api/auth/login', params)
}

/** 取当前登录用户资料 */
export function getProfile() {
  return get('/api/user/profile')
}

/** 更新昵称/头像 */
export function updateProfile(params) {
  return put('/api/user/profile', params)
}

export default { login, getProfile, updateProfile }
