package com.dazhihui.lingshou.domain.service.impl;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.dazhihui.lingshou.auth.JwtUtil;
import com.dazhihui.lingshou.common.BizException;
import com.dazhihui.lingshou.config.WechatProperties;
import com.dazhihui.lingshou.domain.service.UserService;
import com.dazhihui.lingshou.domain.service.WechatService;
import com.dazhihui.lingshou.dto.cmd.LoginCmd;
import com.dazhihui.lingshou.dto.cmd.UserUpdateCmd;
import com.dazhihui.lingshou.dto.vo.LoginVO;
import com.dazhihui.lingshou.dto.vo.UserVO;
import com.dazhihui.lingshou.entity.UserDO;
import com.dazhihui.lingshou.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.UUID;

/**
 * 用户服务实现。
 *
 * <p>登录采用「upsert」思路：按 openid 找不到就新建，找到就复用，
 * 因此小程序端首次进入即完成注册，无需单独的注册接口。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    /** 新用户默认昵称 */
    private static final String DEFAULT_NICKNAME = "驯兽师";

    /** 新用户默认头像 */
    private static final String DEFAULT_AVATAR = "🐉";

    /** 本地兜底 openid 前缀，与老逻辑保持一致 */
    private static final String LOCAL_OPENID_PREFIX = "local_";

    private final UserMapper userMapper;

    private final JwtUtil jwtUtil;

    private final WechatService wechatService;

    private final WechatProperties wechatProperties;

    @Override
    public LoginVO login(LoginCmd cmd) {
        // 解析 openid：微信登录用 code 换，否则用本地 id 兜底
        String openid = resolveOpenid(cmd);

        // 按 openid upsert 用户
        UserDO user = userMapper.selectOne(
                Wrappers.<UserDO>lambdaQuery().eq(UserDO::getOpenid, openid));
        if (user == null) {

            // 首次登录，落一条新用户
            user = buildNewUser(openid, cmd);
            userMapper.insert(user);
            log.info("新用户注册 openid={}, userId={}", openid, user.getId());
        }

        // 签发 token 并组装出参
        String token = jwtUtil.generateToken(user.getId(), openid);
        LoginVO loginVO = new LoginVO();
        loginVO.setToken(token);
        loginVO.setUser(toVO(user));
        return loginVO;
    }

    @Override
    public UserVO getUser(Long userId) {
        UserDO user = userMapper.selectById(userId);
        if (user == null) {
            throw new BizException("用户不存在");
        }
        return toVO(user);
    }

    @Override
    public UserVO updateUser(Long userId, UserUpdateCmd cmd) {
        UserDO user = userMapper.selectById(userId);
        if (user == null) {
            throw new BizException("用户不存在");
        }

        // 只允许改昵称、头像，传了才改
        if (StringUtils.hasText(cmd.getNickname())) {
            user.setNickname(cmd.getNickname());
        }
        if (StringUtils.hasText(cmd.getAvatar())) {
            user.setAvatar(cmd.getAvatar());
        }
        userMapper.updateById(user);
        return toVO(user);
    }

    /**
     * 解析登录来源得到 openid。
     *
     * <p>优先级：微信云托管注入的真实 openid（X-WX-OPENID） > 微信 code2session > 客户端 localId 兜底。
     * 云托管场景下拿到的就是真实 openid，别人扫码即各自独立账号，无需配 AppSecret。
     *
     * @param cmd 登录入参
     * @return openid
     */
    private String resolveOpenid(LoginCmd cmd) {
        // 微信云托管 callContainer 自动注入的真实 openid，最可信，优先使用
        if (StringUtils.hasText(cmd.getWxOpenid())) {
            return cmd.getWxOpenid();
        }
        if (Boolean.TRUE.equals(wechatProperties.getEnabled())) {
            if (!StringUtils.hasText(cmd.getCode())) {
                throw new BizException("缺少微信登录凭证 code");
            }
            return wechatService.getOpenid(cmd.getCode());
        }

        // 微信登录未开启，用本地 id 兜底
        if (StringUtils.hasText(cmd.getLocalId())) {
            return cmd.getLocalId();
        }
        return LOCAL_OPENID_PREFIX + UUID.randomUUID().toString().replace("-", "");
    }

    /**
     * 构造一条带默认资源的新用户。默认资源与老小程序 initDefaultValues 保持一致。
     *
     * @param openid 用户 openid
     * @param cmd    登录入参（取昵称、头像初始值）
     * @return 新用户 DO
     */
    private UserDO buildNewUser(String openid, LoginCmd cmd) {
        UserDO user = new UserDO();
        user.setOpenid(openid);
        user.setNickname(StringUtils.hasText(cmd.getNickname()) ? cmd.getNickname() : DEFAULT_NICKNAME);
        user.setAvatar(StringUtils.hasText(cmd.getAvatar()) ? cmd.getAvatar() : DEFAULT_AVATAR);
        user.setLevel(1);
        user.setExp(0);
        user.setSilver(100);
        user.setPearls(10);
        user.setEssence(0);
        user.setKunxianSuo(3);
        return user;
    }

    /**
     * DO 转前端 VO。
     *
     * @param user 用户 DO
     * @return 用户 VO
     */
    private UserVO toVO(UserDO user) {
        UserVO vo = new UserVO();
        BeanUtils.copyProperties(user, vo);
        return vo;
    }
}
