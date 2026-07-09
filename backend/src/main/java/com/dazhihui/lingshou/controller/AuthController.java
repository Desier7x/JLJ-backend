package com.dazhihui.lingshou.controller;

import com.dazhihui.lingshou.common.Result;
import com.dazhihui.lingshou.domain.service.UserService;
import com.dazhihui.lingshou.dto.cmd.LoginCmd;
import com.dazhihui.lingshou.dto.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
     * @param cmd 登录入参
     * @return token 与用户资料
     */
    @PostMapping("/login")
    public Result<LoginVO> login(@RequestBody LoginCmd cmd) {
        return Result.success(userService.login(cmd));
    }
}
