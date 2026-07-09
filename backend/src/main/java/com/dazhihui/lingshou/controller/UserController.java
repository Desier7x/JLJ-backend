package com.dazhihui.lingshou.controller;

import com.dazhihui.lingshou.auth.UserContext;
import com.dazhihui.lingshou.common.Result;
import com.dazhihui.lingshou.domain.service.UserService;
import com.dazhihui.lingshou.dto.cmd.UserUpdateCmd;
import com.dazhihui.lingshou.dto.vo.UserVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 用户资料入口。需登录，userId 从 token 解析后由拦截器放进 {@link UserContext}。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * 取当前登录用户资料。
     *
     * @return 用户资料
     */
    @GetMapping("/profile")
    public Result<UserVO> profile() {
        Long userId = UserContext.getUserId();
        return Result.success(userService.getUser(userId));
    }

    /**
     * 更新当前登录用户的昵称/头像。
     *
     * @param cmd 更新入参
     * @return 更新后的用户资料
     */
    @PutMapping("/profile")
    public Result<UserVO> updateProfile(@RequestBody UserUpdateCmd cmd) {
        Long userId = UserContext.getUserId();
        return Result.success(userService.updateUser(userId, cmd));
    }
}
