package com.dazhihui.lingshou.auth;

import com.dazhihui.lingshou.common.Result;
import com.dazhihui.lingshou.common.ResultCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import java.nio.charset.StandardCharsets;

/**
 * 登录鉴权拦截器：从请求头 Authorization: Bearer &lt;token&gt; 里取 token，
 * 校验通过则把 userId 放进 {@link UserContext}，否则直接返回未登录。
 *
 * <p>三步走：
 * <ol>
 *   <li>取 Authorization 头，剥掉 Bearer 前缀</li>
 *   <li>用 JwtUtil 校验并解出 userId，失败则回 401 风格的统一 Result</li>
 *   <li>afterCompletion 里清理 ThreadLocal</li>
 * </ol>
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {

    /** 鉴权请求头名 */
    private static final String HEADER_AUTH = "Authorization";

    /** token 前缀 */
    private static final String TOKEN_PREFIX = "Bearer ";

    private final JwtUtil jwtUtil;

    private final ObjectMapper objectMapper;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 取头、剥前缀
        String authHeader = request.getHeader(HEADER_AUTH);
        String token = null;
        if (StringUtils.hasText(authHeader) && authHeader.startsWith(TOKEN_PREFIX)) {
            token = authHeader.substring(TOKEN_PREFIX.length());
        }

        // 没带 token 直接拦
        if (!StringUtils.hasText(token)) {
            writeUnauthorized(response);
            return false;
        }

        // 校验并解出 userId，解不出说明过期或非法
        Long userId = jwtUtil.parseUserId(token);
        if (userId == null) {
            writeUnauthorized(response);
            return false;
        }

        UserContext.setUserId(userId);
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        // 必须清理，防止线程池复用串数据
        UserContext.clear();
    }

    /**
     * 向响应写出统一格式的未登录错误。
     *
     * @param response 响应对象
     * @throws Exception 写出流异常
     */
    private void writeUnauthorized(HttpServletResponse response) throws Exception {
        response.setStatus(HttpServletResponse.SC_OK);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        Result<Void> result = Result.fail(ResultCode.UNAUTHORIZED);
        response.getWriter().write(objectMapper.writeValueAsString(result));
    }
}
