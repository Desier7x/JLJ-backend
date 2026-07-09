#!/usr/bin/env bash
#
# 一键启动灵兽传说后端（本地开发用）。
#
# 做的事：
#   1. 把 JAVA_HOME 切到 JDK 17（Spring Boot 3 要求 17+）
#   2. 用 dev-settings.xml 绕开连不上的公司 Nexus 私服（直连 Maven 中央仓库 + 本地缓存）
#   3. 启动 Spring Boot
#
# 说明：若你在公司内网、Nexus 可达，可直接用 `mvn spring-boot:run`，无需本脚本。
#
set -e

# 优先用 SDKMAN 里的 JDK 17
JDK17_HOME="$HOME/.sdkman/candidates/java/17.0.9-tem"
if [ -d "$JDK17_HOME" ]; then
  export JAVA_HOME="$JDK17_HOME"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

echo "JAVA_HOME=$JAVA_HOME"
java -version

cd "$(dirname "$0")"

# dev-settings.xml 存在则用它（绕开 Nexus 镜像），否则用默认 settings
if [ -f dev-settings.xml ]; then
  mvn -s dev-settings.xml -gs dev-settings.xml -DskipTests spring-boot:run
else
  mvn -DskipTests spring-boot:run
fi
