package com.dazhihui.lingshou;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 灵兽传说游戏后端启动类。
 *
 * <p>这是一个独立的 Spring Boot 服务，替代原微信云开发（云函数 + 云数据库），
 * 为「灵兽传说」小程序提供 HTTP 接口 + MySQL 持久化 + JWT 鉴权。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@SpringBootApplication
@MapperScan("com.dazhihui.lingshou.mapper")
public class LingShouApplication {

    public static void main(String[] args) {
        SpringApplication.run(LingShouApplication.class, args);
    }
}
