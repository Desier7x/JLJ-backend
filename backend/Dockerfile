# 多阶段构建：构建阶段用 Maven 打 jar，运行阶段只带 JRE，镜像更小。
#
# 关键点：构建阶段必须带 dev-settings.xml。
# 微信云托管的构建发生在云端（不在公司内网），默认 settings.xml 会把依赖指向
# 公司 Nexus（10.84.4.143），云端连不上会导致构建失败；dev-settings.xml 直连中央仓库。

# ---------- 构建阶段 ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build

# 先只拷 pom 和 settings，利用 Docker 层缓存预热依赖，源码没变时不必重新下载
COPY pom.xml .
COPY dev-settings.xml .
RUN mvn -s dev-settings.xml -gs dev-settings.xml -B dependency:go-offline || true

# 再拷源码打包
COPY src ./src
RUN mvn -s dev-settings.xml -gs dev-settings.xml -B -DskipTests clean package

# ---------- 运行阶段 ----------
FROM eclipse-temurin:17-jre
WORKDIR /app

# 拷贝构建产物（artifactId-version.jar）
COPY --from=build /build/target/*.jar /app/app.jar

# 应用监听 8080（云托管控制台的「服务端口」需填 8080）
EXPOSE 8080

# 时区设为东八区，避免日志/时间字段错乱
ENV TZ=Asia/Shanghai

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
