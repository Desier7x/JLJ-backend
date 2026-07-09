package com.dazhihui.lingshou.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT 相关配置，对应 application.yml 中的 jlj.jwt.*。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
@Component
@ConfigurationProperties(prefix = "jlj.jwt")
public class JwtProperties {

    /** 签名密钥，长度需 ≥ 32 字节（HS256 要求），生产环境用环境变量覆盖 */
    private String secret;

    /** token 有效期，单位毫秒 */
    private Long expireMillis;
}
