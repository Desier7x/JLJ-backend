package com.dazhihui.lingshou.dto.vo;

import lombok.Data;

/**
 * 登录出参：token + 用户资料。
 * 前端拿到 token 后存起来，之后每个请求带 Authorization: Bearer &lt;token&gt;。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
public class LoginVO {

    /** 登录令牌 JWT */
    private String token;

    /** 用户资料 */
    private UserVO user;
}
