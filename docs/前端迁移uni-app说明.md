# 灵兽传说 · 前端迁移说明（微信原生小程序 → uni-app）

> 本文记录本次改动：把「灵兽传说」前端从**微信原生小程序**（含微信云开发）1:1 重写为 **uni-app (Vue3 + Vite + JavaScript)**，登录改调独立 Java 后端，其余游戏数据暂沿用本地存储。
>
> - 改动日期：2026-07-09
> - 改动性质：**重建 `frontend/` 目录**，彻底移除微信云开发
> - 影响范围：前端整体重写；旧微信原生代码已删除（git commit `43358ac` 可随时找回）

---

## 一、背景与动机

配合后端从微信云开发迁移到独立 Java 服务（见 `docs/后端脚手架搭建说明.md`），前端也需要相应调整：

- 去掉 `wx.cloud` / `cloudfunctions/` / `utils/cloudDB.js`，登录改走 Java 后端 `POST /jlj/api/auth/login`。
- 从微信原生语法迁到 uni-app，便于后续一套代码多端（H5 / 各家小程序）编译，工程化（Vite / npm / 组件化）也更规范。
- 状态管理用 Pinia 替代 `getApp().globalData`。

本次目标：**8 个页面 1:1 迁移、功能不变、先跑通**。除登录外，游戏数据（灵兽/货币/家园/对战）继续暂存本地，行为与旧版一致（旧版 `enableCloud=false` 本就走本地）。

---

## 二、技术选型

| 项 | 选择 | 说明 |
|---|---|---|
| 框架 | uni-app (Vue3 + Vite) | 官方 `uni-preset-vue#vite` JS 模板 |
| 语言 | JavaScript | 页面用 Vue Options API，贴近原 `Page({})` 写法 |
| 状态管理 | Pinia 2 | 替代 `getApp().globalData` |
| 网络 | `uni.request` 封装 | 带 token、统一解包 `{code,message,data}` |
| 本地存储 | `uni.setStorageSync` | 键名沿用旧小程序，老数据不丢 |
| 编译目标 | mp-weixin（微信小程序） | 亦可扩展到 H5/其他小程序 |

---

## 三、目录结构

```
frontend/
├── package.json          # uni-app vue3 依赖（含 pinia）
├── vite.config.js
├── index.html
├── README.md             # 前端使用文档
└── src/
    ├── main.js           # createSSRApp + Pinia
    ├── App.vue           # 全局 onLaunch/onShow 初始化 + 全局样式（原 app.wxss）
    ├── pages.json        # 8 页路由 + 5 个 tab（替代 app.json）
    ├── manifest.json     # appid=wx60bbae75ae79062b 等
    ├── uni.scss
    ├── data/beasts.js    # 灵兽/技能/地图静态数据（纯逻辑，原样搬入）
    ├── stores/game.js    # 全局游戏状态（复刻 globalData + 本地读写）
    ├── utils/
    │   ├── storage.js    # 本地存储封装
    │   ├── request.js    # uni.request 封装（带 token、解包 {code,message,data}）
    │   └── api.js        # login / getProfile / updateProfile
    ├── static/tab/*.png  # tabBar 图标（从旧 images/tab 搬）
    └── pages/{login,index,capture,battle,home,profile,beast,treasure}/*.vue
```

---

## 四、迁移映射规则（逐页套用）

**模板（wxml → Vue template）**

| 微信原生 | uni-app / Vue |
|---|---|
| `wx:if` / `wx:elif` / `wx:else` | `v-if` / `v-else-if` / `v-else` |
| `wx:for` + `wx:key` | `v-for` + `:key` |
| `bindtap` / `catchtap` | `@click` / `@click.stop` |
| `data-x` + `e.currentTarget.dataset` | 直接 `@click="fn(item, index)"` |
| `style="width:{{x}}%"` | `:style` 绑定 |
| class 三元 | `:class` 绑定 |
| `{{ }}` 插值 | 不变 |

**脚本（js → Vue Options API）**

| 微信原生 | uni-app / Vue |
|---|---|
| `Page({ data, onLoad, methods })` | `export default { data(){}, onLoad(){}, onShow(){}, methods:{}, computed:{} }` |
| `this.setData({ x })` | `this.x = ...`（响应式直接赋值） |
| `getApp().globalData` | `useGameStore()`（Pinia） |
| `wx.getStorageSync` / `setStorageSync` | `uni.getStorageSync` / `setStorageSync` |
| `wx.cloud.callFunction` | `uni.request`（经 `utils/request.js`） |
| `wx.createImage` 预加载 | `uni.getImageInfo` |
| `wx.switchTab` / `navigateTo` | `uni.switchTab` / `uni.navigateTo` |

**样式**：`rpx` uni-app 原生支持；`@keyframes` 动画整段照搬；页面样式放 `<style scoped>`，全局样式进 `App.vue`。

---

## 五、数据层设计

- **`stores/game.js`（Pinia）**：state = `{ token, openid, userInfo, beasts, currentBeast, jingShanIslandArea }`；actions 复刻 `app.js` 的方法（`initFromStorage` / `loadUserData` / `initDefaultValues` / `setAuth` / `persist` / `saveUserData` / `saveBeastsData` / `addBeast` / `selectBeast` / `updateExp` / `clearAll`）。初始资源沿用 `initDefaultValues`（银票 100 / 灵珠 10 / 捆仙索 3）。
- **`utils/request.js`**：`BASE_URL = http://localhost:8080/jlj`，自动带 `Authorization: Bearer <token>`；`code===0` 返回 `data`，`code===1002`（未登录/过期）跳登录页。
- **`utils/api.js`**：`login({ localId, nickname, avatar })` → `POST /api/auth/login`，存 token + 写 userInfo 到 store；字段做 camel 对齐（`kunxian_suo` ↔ `kunxianSuo`）。
- **存储键名与旧版保持一致**（`beastData` / `garden_*` / `meditation_data` / `token` / `openid`），老用户本地数据不丢。

---

## 六、页面迁移清单

| 页面 | tab | 说明 |
|---|:---:|---|
| `login` | — | 接入 Java 登录，存 token / 写 store / 跳首页 |
| `index` | ✅ | 首页，展示用户与灵兽概览 |
| `capture` | ✅ | 模拟定位、抓捕概率、探索派遣定时器、大量 CSS 动画 |
| `battle` | ✅ | 3v3 车轮战、属性羁绊、自动战斗链、攻击动画 |
| `home` | ✅ | 灵田种植状态机 + 打坐修炼计时 |
| `profile` | ✅ | 个人中心（顺手修复 `beastTypes`/`hasBeast`/`collectedBeastCount` 数据层缺失） |
| `beast` | — | 灵兽详情 / 图鉴双视图 + 图片预加载 |
| `treasure` | — | 珍宝阁商店（食物/丹药/道具），购买直接改 store 并落本地 |

> tabBar 共 5 项：首页 / 抓捕 / 对战 / 家园 / 我的；`login` 与 `beast`、`treasure` 为非 tab 页，用 `navigateTo` 进入。

---

## 七、登录链路（唯一依赖后端的部分）

```
pages/login 提交
  → utils/api.login() 调 POST http://localhost:8080/jlj/api/auth/login
  → 存 token + 写用户资料到 Pinia
  → uni.switchTab 进首页
```

> 该链路依赖**后端 + MySQL 已启动**（见 `backend/README.md`）。后端未起时登录会弹错误提示，其余走本地数据的页面仍可正常开发调试。切后端地址改 `src/utils/request.js` 的 `BASE_URL`。

---

## 八、工作流变化（重要）

旧版用微信开发者工具直接打开项目根目录即可；uni-app 需要**先编译再打开产物**：

```bash
cd frontend
npm install

# 编译到微信小程序（开发模式，带 watch）
npm run dev:mp-weixin
```

- 编译产物在 `frontend/dist/dev/mp-weixin`。
- **用微信开发者工具打开 `frontend/dist/dev/mp-weixin`（不是 `frontend/` 本身）**，AppID 使用 `wx60bbae75ae79062b`。
- 发行构建：`npm run build:mp-weixin`（产物在 `frontend/dist/build/mp-weixin`）。

---

## 九、验证结果

- `npm run build:mp-weixin`、`npm run dev:mp-weixin` 均编译通过，产物结构正常。
- 8 个页面、5 个 tab 均迁移完成，交互与旧版一致。
- lint 无报错。

---

## 十、后续待办（TODO）

- [ ] 真机 / 发布：`BASE_URL` 换 HTTPS 域名，并在小程序后台配置 request 合法域名。
- [ ] 灵兽 / 战斗 / 家园 / 珍宝阁数据逐步上移后端（对齐后端迭代）。
- [ ] 微信正式登录接入（`wx.login()` code → 后端 `code2session`）。
- [ ] 视情况补充多端（H5 等）适配与 UI 细节回归。
