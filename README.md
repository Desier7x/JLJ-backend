# 灵兽传说 - 前后端分离小游戏

一款基于地理位置的灵兽养成对战游戏，玩家需要前往君山岛景区的各个景点来抓捕灵兽。

项目已从「微信原生小程序 + 云开发」重构为 **前后端分离**：

- 前端：uni-app (Vue3 + Vite + JavaScript)，编译到微信小程序。
- 后端：Java Spring Boot + MySQL，负责登录鉴权与用户资料。
- 数据：登录走后端，其余游戏数据（灵兽/货币/家园/对战）暂存本地。

## 游戏特色

- 📍 **地理位置抓捕**: 只能在君山岛景区内的特定景点抓捕灵兽
- 🎮 **回合制对战**: 3v3 车轮战 + 属性羁绊
- 🐉 **灵兽养成**: 收集并培养各种稀有灵兽
- 📚 **灵兽图鉴**: 收集所有灵兽完成图鉴

## 项目结构

```
JLJ/
├── frontend/           # uni-app 前端（详见 frontend/README.md）
│   └── src/
│       ├── App.vue / main.js / pages.json / manifest.json
│       ├── data/beasts.js       # 灵兽/技能静态数据
│       ├── stores/game.js       # Pinia 全局状态（替代 globalData）
│       ├── utils/               # request / api / storage
│       └── pages/{login,index,capture,battle,home,profile,beast,treasure}
├── backend/            # Java Spring Boot 后端（详见 backend/README.md）
└── docs/               # 项目文档
```

## 快速开始

```bash
# 后端（登录接口依赖，需 MySQL）
cd backend && ./run.sh        # 详见 backend/README.md

# 前端
cd frontend && npm install && npm run dev:mp-weixin
# 用微信开发者工具打开 frontend/dist/dev/mp-weixin
```

## 功能模块

### 1. 首页 (index)
- 展示玩家信息和等级
- 展示已收集的灵兽列表
- 快捷入口导航

### 2. 登录系统 (login)
- 自定义昵称和头像
- 微信授权登录
- 用户信息云端保存

### 3. 抓捕系统 (capture)
- 获取用户当前位置
- 判断是否在君山岛景区内
- 显示附近景点列表
- 扫描抓捕灵兽
- 稀有度影响抓捕成功率

### 4. 对战系统 (battle)
- 随机生成敌方灵兽
- 回合制战斗
- 技能选择（攻击、防御、治疗）
- 战斗动画和日志
- 胜利获得经验值

### 5. 灵兽系统 (beast)
- 灵兽详情展示
- 属性和技能查看
- 图鉴收集进度

### 6. 个人中心 (profile)
- 用户信息和等级
- 游戏统计数据
- 成就系统
- 设置功能（清除数据）

## 数据与存储

- **登录**：调用后端 `POST /jlj/api/auth/login`，返回 `token` + 用户资料，`token` 存本地，后续请求带 `Authorization: Bearer <token>`。
- **游戏数据**：灵兽、货币、家园、对战统计等暂存本地（`uni.setStorageSync`），键名沿用原小程序（`beastData` / `garden_*` / `meditation_data`），便于后续接入后端。
- 后端接口、建表、启动方式见 `backend/README.md` 与 `docs/后端脚手架搭建说明.md`。

## 君山岛景点

- 二妃墓 - 青鸾
- 洞庭庙 - 蛟龙
- 柳毅井 - 麒麟
- 飞来钟 - 兔仙
- 朗吟亭 - 狐狐
- 君山公园入口 - 熊宝
- 有缘桥 - 灵虎
- 湘妃祠 - 龙马

## 灵兽稀有度

- 普通 (common) - 70% 抓捕成功率
- 稀有 (rare) - 40% 抓捕成功率
- 传说 (legendary) - 20% 抓捕成功率

## 开发说明

### 环境要求
- Node.js 18+ / npm
- 微信开发者工具（AppID：`wx60bbae75ae79062b`）
- JDK 17 + MySQL（仅登录接口需要，见 `backend/README.md`）

### 运行步骤
1. 启动后端（可选，仅登录需要）：`cd backend && ./run.sh`
2. 前端安装依赖并编译：`cd frontend && npm install && npm run dev:mp-weixin`
3. 用微信开发者工具打开 `frontend/dist/dev/mp-weixin`（不是 `frontend/` 本身）

### 测试说明
- 抓捕页当前使用模拟定位（`getMockLocation`），默认君山岛 - 二妃墓，无需真实定位权限。
- 君山岛坐标：纬度 29.3375，经度 113.0825