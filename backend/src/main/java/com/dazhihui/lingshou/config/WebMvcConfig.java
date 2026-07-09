package com.dazhihui.lingshou.config;

import com.dazhihui.lingshou.auth.AuthInterceptor;
import com.dazhihui.lingshou.auth.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

/**
 * Web MVC 配置：注册鉴权拦截器 + 放开跨域。
 *
 * <p>拦截所有接口，但放行登录相关的 /auth/**（登录时还没有 token）。
 * 小程序内 wx.request 本身不受浏览器同源策略约束，这里开 CORS 主要方便
 * 用浏览器/网页调试工具联调。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    /** 免鉴权白名单：登录、健康检查、错误页 */
    private static final List<String> WHITE_LIST = List.of("/api/auth/**", "/api/ping", "/error");

    private final JwtUtil jwtUtil;

    private final ObjectMapper objectMapper;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(jwtUtil, objectMapper))
                .addPathPatterns("/**")
                .excludePathPatterns(WHITE_LIST);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
