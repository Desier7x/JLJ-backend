# 灵兽传说 · 后端服务 (lingshou-server)

「灵兽传说」小程序的独立 Java 后端，替代原微信云开发（云函数 + 云数据库）。

- **技术栈**：JDK 17 + Spring Boot 3.3.5 + MyBatis-Plus 3.5.7 + MySQL 8 + JWT
- **定位**：这是一个**脚手架**。目前只跑通了「登录 / 用户资料」一条主线，其余游戏功能后续逐步往里塞。

## 目录结构

```
backend/
├── pom.xml                 # Maven 依赖
├── run.sh                  # 一键启动脚本（本地开发）
├── dev-settings.xml        # 本地 Maven 配置（绕开公司 Nexus，见下方「常见问题」）
├── sql/
│   └── schema.sql          # 建库建表脚本
└── src/main/
    ├── java/com/dazhihui/lingshou/
    │   ├── LingShouApplication.java   # 启动类
    │   ├── common/         # 统一返回 Result / 业务异常 / 全局异常处理
    │   ├── config/         # JWT、微信、Web MVC(拦截器+CORS)、MyBatis-Plus 配置
    │   ├── auth/           # JwtUtil / 鉴权拦截器 / 当前用户上下文 UserContext
    │   ├── controller/     # 接口层：Ping / Auth(登录) / User(资料)
    │   ├── domain/service/ # 业务层：UserService / WechatService
    │   ├── dto/            # cmd(入参) / vo(出参)
    │   ├── entity/         # DO，对应数据库表
    │   └── mapper/         # MyBatis-Plus Mapper
    └── resources/
        └── application.yml # 配置：端口/上下文/数据源/JWT/微信
```

分层约定沿用团队既有风格：`controller / domain.service / dto(cmd,vo) / mapper / entity`。

## 现有接口

服务端口 `8080`，统一上下文前缀 `/jlj`。返回体统一为 `{ code, message, data }`，`code=0` 为成功。

| 方法 | 路径 | 说明 | 是否需要 token |
|------|------|------|:---:|
| GET  | `/jlj/api/ping` | 健康检查，返回 pong（不依赖数据库） | 否 |
| POST | `/jlj/api/auth/login` | 登录（不存在自动注册），返回 token + 用户资料 | 否 |
| GET  | `/jlj/api/user/profile` | 取当前登录用户资料 | 是 |
| PUT  | `/jlj/api/user/profile` | 更新昵称/头像 | 是 |

带 token 的请求需在请求头加：`Authorization: Bearer <token>`。

## 快速开始

### 1. 准备 MySQL

```bash
# 建库建表（按你的 MySQL 账号密码调整）
mysql -u root -p < sql/schema.sql
```

然后在 `src/main/resources/application.yml` 里填上你的数据库账号密码：

```yaml
spring:
  datasource:
    username: root
    password: 你的密码
```

> 脚手架阶段已设置 `hikari.initialization-fail-timeout: -1`，即使数据库没配好，服务也能先启动，
> 只是访问到数据库相关接口时才会报错。方便先把架子跑起来。

### 2. 启动

```bash
# 方式一：一键脚本（自动切 JDK17 + 绕开 Nexus）
./run.sh

# 方式二：手动
export JAVA_HOME=$HOME/.sdkman/candidates/java/17.0.9-tem
mvn spring-boot:run
```

### 3. 验证

```bash
curl http://localhost:8080/jlj/api/ping
# {"code":0,"message":"成功","data":"pong"}

# 登录（微信登录默认关闭，用 localId 兜底即可拿到 token）
curl -X POST http://localhost:8080/jlj/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"localId":"test_user_001","nickname":"测试驯兽师","avatar":"🐉"}'
```

## 登录说明（微信登录开关）

`application.yml` 里 `jlj.wechat.enabled` 控制登录方式：

- `false`（默认）：不调用微信接口，用客户端传的 `localId` 作为用户标识（对应老小程序的 `local_user_xxx` 逻辑），**无需 AppID 即可开发**。
- `true`：小程序端 `wx.login()` 拿 `code` 传后端，后端用 `AppID + AppSecret` 调微信 `code2session` 换真实 `openid`。此时需配置：

```yaml
jlj:
  wechat:
    enabled: true
    app-id: ${JLJ_WECHAT_APPID}
    app-secret: ${JLJ_WECHAT_SECRET}
```

## 小程序端后续如何接入（暂未改动前端）

老代码通过 `utils/cloudDB.js` 调 `wx.cloud.callFunction(...)`。迁移时把它替换成 `wx.request(...)` 打后端接口即可，例如：

```js
// 登录
wx.request({
  url: 'http://localhost:8080/jlj/api/auth/login',
  method: 'POST',
  data: { localId: wx.getStorageSync('openid'), nickname, avatar },
  success(res) {
    const { token, user } = res.data.data
    wx.setStorageSync('token', token)
    // 之后所有请求带上 header: { Authorization: 'Bearer ' + token }
  }
})
```

> 注意：微信小程序正式环境要求 request 域名为 **HTTPS 且在后台配置白名单**；本地开发可在开发者工具里勾选「不校验合法域名」。

## 常见问题

**Q：`mvn` 报连不上 `10.84.4.143:8081`（公司 Nexus）？**
不在公司内网时 Nexus 不可达。用仓库里的 `dev-settings.xml` 绕开它直连中央仓库：

```bash
mvn -s dev-settings.xml -gs dev-settings.xml spring-boot:run
```

`run.sh` 已经自动带上了这两个参数。

**Q：`mvn` 提示需要 Java 17？**
本机默认 `java` 可能是 JDK 8。用 SDKMAN 切换：`sdk use java 17.0.9-tem`，或直接用 `run.sh`。
