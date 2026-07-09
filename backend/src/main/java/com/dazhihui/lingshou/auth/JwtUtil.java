package com.dazhihui.lingshou.auth;

import com.dazhihui.lingshou.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * JWT 工具：负责签发和解析 token。
 *
 * <p>术语：
 * <ul>
 *   <li>subject = token 主体，这里存用户主键 userId</li>
 *   <li>claim openid = 额外塞进 token 的用户 openid，便于免查库拿到</li>
 * </ul>
 *
 * <p>用对称加密 HS256，密钥来自配置 jlj.jwt.secret（需 ≥ 32 字节）。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Slf4j
@Component
public class JwtUtil {

    /** token 里存 openid 的 claim key */
    private static final String CLAIM_OPENID = "openid";

    private final SecretKey secretKey;

    private final Long expireMillis;

    public JwtUtil(JwtProperties jwtProperties) {
        this.secretKey = Keys.hmacShaKeyFor(jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8));
        this.expireMillis = jwtProperties.getExpireMillis();
    }

    /**
     * 签发 token。
     *
     * @param userId 用户主键，写入 subject
     * @param openid 用户 openid，写入自定义 claim
     * @return 签名后的 JWT 字符串
     */
    public String generateToken(Long userId, String openid) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim(CLAIM_OPENID, openid)
                .issuedAt(new Date(now))
                .expiration(new Date(now + expireMillis))
                .signWith(secretKey)
                .compact();
    }

    /**
     * 解析并校验 token，取出用户主键。
     *
     * @param token JWT 字符串
     * @return 用户主键；token 非法或过期时返回 null
     */
    public Long parseUserId(String token) {
        Claims claims = parseClaims(token);
        if (claims == null) {
            return null;
        }
        return Long.valueOf(claims.getSubject());
    }

    /**
     * 解析并校验 token，取出 openid。
     *
     * @param token JWT 字符串
     * @return openid；token 非法或过期时返回 null
     */
    public String parseOpenid(String token) {
        Claims claims = parseClaims(token);
        if (claims == null) {
            return null;
        }
        return claims.get(CLAIM_OPENID, String.class);
    }

    /**
     * 校验并解出 payload。
     *
     * @param token JWT 字符串
     * @return Claims；校验失败返回 null
     */
    private Claims parseClaims(String token) {
        try {
            Jws<Claims> jws = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token);
            return jws.getPayload();
        } catch (Exception ex) {

            // token 过期/被篡改/格式错都会走到这，属于预期内，warn 即可
            log.warn("token 解析失败：{}", ex.getMessage());
            return null;
        }
    }
}
