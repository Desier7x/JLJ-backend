// 后端接入配置。集中管理「微信云托管」与「本地 http 调试」两种模式。
//
// 部署到微信云托管后，把下面 CLOUD.env / CLOUD.service 换成你在控制台看到的真实值。

// 微信云托管配置（开通后回填）
export const CLOUD = {
  // 云托管「环境 ID」，形如 prod-xxxxxx，在云托管控制台 → 环境设置 里可见
  env: 'REPLACE_WITH_YOUR_ENV_ID',
  // 云托管「服务名称」，新建服务时填的名字，本项目建议用 lingshou-server
  service: 'lingshou-server',
}

// 是否走微信云托管调用。
// - 小程序体验版 / 正式版：必须 true（免备案、免域名的关键）
// - 仅本机 H5 预览联调本地后端时：可临时改为 false，走下面的 HTTP_BASE_URL
export const USE_CLOUD = true

// 仅当 USE_CLOUD=false（如本机 H5 调试）时生效的后端地址
export const HTTP_BASE_URL = 'http://localhost:8080/jlj'

// 后端统一上下文前缀（对应 application.yml 的 server.servlet.context-path）
export const CONTEXT_PATH = '/jlj'
