# 灵兽传说 - 前端 (uni-app)

微信原生小程序已迁移为 **uni-app (Vue3 + Vite + JavaScript)**。登录走 Java 后端，其余游戏数据（灵兽/货币/家园/对战）暂存本地。

## 技术栈

- uni-app (Vue3 + Vite)
- Pinia（全局状态，替代原 `getApp().globalData`）
- 本地存储（`uni.setStorageSync`，键名沿用原小程序：`beastData` / `garden_*` / `meditation_data` / `token` / `openid`）

## 目录结构

```
frontend/
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── main.js            # createSSRApp + Pinia
    ├── App.vue            # 全局初始化（onLaunch 读本地）+ 全局样式（原 app.wxss）
    ├── pages.json         # 路由 + tabBar（替代 app.json）
    ├── manifest.json      # appid 等（mp-weixin.appid = wx60bbae75ae79062b）
    ├── uni.scss
    ├── data/beasts.js     # 灵兽/技能/地图静态数据（纯逻辑，原样搬入）
    ├── stores/game.js     # 全局游戏状态（复刻 globalData + 本地读写）
    ├── utils/
    │   ├── storage.js     # 本地存储封装
    │   ├── request.js     # uni.request 封装（带 token、解包 {code,message,data}）
    │   └── api.js         # login / getProfile / updateProfile
    ├── static/tab/*.png   # tabBar 图标
    └── pages/{login,index,capture,battle,home,profile,beast,treasure}/*.vue
```

## 本地开发

```bash
cd frontend
npm install

# 编译到微信小程序（开发模式，带 watch）
npm run dev:mp-weixin
```

编译产物在 `frontend/dist/dev/mp-weixin`。

**用微信开发者工具打开 `frontend/dist/dev/mp-weixin`（不是 `frontend/` 本身）**，AppID 使用 `wx60bbae75ae79062b`。

发行构建：

```bash
npm run build:mp-weixin   # 产物在 frontend/dist/build/mp-weixin
```

## 登录链路

`pages/login` 提交 → `utils/api.login()` 调 `POST http://localhost:8080/jlj/api/auth/login` → 存 `token` + 写用户资料到 Pinia → `switchTab` 进首页。

> 该链路依赖后端 + MySQL 已启动（见 `backend/README.md`）。后端未起时登录会弹错误提示，其余页面（本地数据）仍可正常开发调试。

如需切后端地址，改 `src/utils/request.js` 的 `BASE_URL`。
