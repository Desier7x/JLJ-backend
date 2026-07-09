package com.dazhihui.lingshou.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 微信小程序相关配置，对应 application.yml 中的 jlj.wechat.*。
 *
 * <p>enabled=false 时不调用微信 code2session 接口，直接用客户端传来的本地 id 兜底，
 * 方便没有 AppID 的本地开发。拿到真实 AppID 后置 true 即走微信登录。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
@Component
@ConfigurationProperties(prefix = "jlj.wechat")
public class WechatProperties {

    /** 是否启用微信 code2session 换取真实 openid */
    private Boolean enabled;

    /** 小程序 AppID */
    private String appId;

    /** 小程序 AppSecret */
    private String appSecret;
}
