package com.dazhihui.lingshou.controller;

import com.dazhihui.lingshou.common.Result;
import com.dazhihui.lingshou.domain.service.UserService;
import com.dazhihui.lingshou.dto.cmd.LoginCmd;
import com.dazhihui.lingshou.dto.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 登录鉴权入口。该路径在白名单内，无需 token。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * 登录（不存在自动注册），返回 token + 用户资料。
     *
     * <p>微信云托管通过 wx.cloud.callContainer 调用时，微信网关会自动注入 X-WX-OPENID 请求头
     * （当前用户真实 openid）。有该头时优先据此识别用户，无需 AppSecret / code2session。
     *
     * @param cmd      登录入参
     * @param wxOpenid 微信云托管注入的真实 openid（可能为空，如本地 http 调试）
     * @return token 与用户资料
     */
    @PostMapping("/login")
    public Result<LoginVO> login(@RequestBody LoginCmd cmd,
                                 @RequestHeader(value = "X-WX-OPENID", required = false) String wxOpenid) {
        if (StringUtils.hasText(wxOpenid)) {
            cmd.setWxOpenid(wxOpenid);
        }
        return Result.success(userService.login(cmd));
    }
}
