package com.dazhihui.lingshou.domain.service;

import com.dazhihui.lingshou.dto.cmd.LoginCmd;
import com.dazhihui.lingshou.dto.cmd.UserUpdateCmd;
import com.dazhihui.lingshou.dto.vo.LoginVO;
import com.dazhihui.lingshou.dto.vo.UserVO;

/**
 * 用户服务接口：登录、查资料、改资料。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
public interface UserService {

    /**
     * 登录（不存在则自动注册）。
     *
     * <p>先按登录来源解析出 openid（微信 code 或本地 id），再按 openid upsert 用户，
     * 最后签发 token 一起返回。
     *
     * @param cmd 登录入参
     * @return token + 用户资料
     */
    LoginVO login(LoginCmd cmd);

    /**
     * 按主键查用户资料。
     *
     * @param userId 用户主键
     * @return 用户资料
     */
    UserVO getUser(Long userId);

    /**
     * 更新用户昵称/头像。
     *
     * @param userId 用户主键
     * @param cmd    更新入参
     * @return 更新后的用户资料
     */
    UserVO updateUser(Long userId, UserUpdateCmd cmd);
}
