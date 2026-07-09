// 网络请求封装：自动带 token、解包统一返回体 {code, message, data}。
//
// 两种通道：
// - 微信小程序（体验版/正式版）：wx.cloud.callContainer 调微信云托管，免备案、免域名、自带 HTTPS。
// - 其它平台（如本机 H5 调试）：uni.request 打 HTTP_BASE_URL。
import { getStorage, KEYS } from './storage'
import { CLOUD, USE_CLOUD, HTTP_BASE_URL, CONTEXT_PATH } from './config'

// 兼容旧引用：部分模块可能 import { BASE_URL }
export const BASE_URL = HTTP_BASE_URL

// 组装请求头：统一 JSON，带上 token（若有）
function buildHeader() {
  const token = getStorage(KEYS.TOKEN, '')
  const header = { 'content-type': 'application/json' }
  if (token) {
    header['Authorization'] = 'Bearer ' + token
  }
  return header
}

// 处理统一返回体：code===0 解包 data；1002 未登录跳登录页；其余 reject
function handleBody(body, resolve, reject) {
  body = body || {}
  if (body.code === 0) {
    resolve(body.data)
    return
  }
  if (body.code === 1002) {
    uni.reLaunch({ url: '/pages/login/login' })
  }
  reject(new Error(body.message || '请求失败'))
}

// 微信云托管调用（小程序端）
function callContainer(url, method, data) {
  return new Promise((resolve, reject) => {
    const header = buildHeader()
    // 指定要调用的云托管服务；微信网关据此路由，并自动注入 X-WX-OPENID 等身份头
    header['X-WX-SERVICE'] = CLOUD.service
    wx.cloud.callContainer({
      config: { env: CLOUD.env },
      path: CONTEXT_PATH + url,
      method,
      header,
      data,
      success(res) {
        handleBody(res.data, resolve, reject)
      },
      fail(err) {
        reject(new Error(err && err.errMsg ? err.errMsg : '网络请求失败'))
      },
    })
  })
}

// 普通 HTTP 调用（H5/本地调试）
function httpRequest(url, method, data) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: HTTP_BASE_URL + url,
      method,
      data,
      header: buildHeader(),
      success(res) {
        handleBody(res.data, resolve, reject)
      },
      fail(err) {
        reject(new Error(err && err.errMsg ? err.errMsg : '网络请求失败'))
      },
    })
  })
}

function request(url, method, data) {
  // #ifdef MP-WEIXIN
  if (USE_CLOUD) {
    return callContainer(url, method, data)
  }
  // #endif
  return httpRequest(url, method, data)
}

export function get(url, data) {
  return request(url, 'GET', data)
}

export function post(url, data) {
  return request(url, 'POST', data)
}

export function put(url, data) {
  return request(url, 'PUT', data)
}

export default { get, post, put, BASE_URL }
