package com.dazhihui.lingshou.domain.service;

import com.dazhihui.lingshou.common.BizException;
import com.dazhihui.lingshou.config.WechatProperties;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * 微信小程序服务：用 wx.login 拿到的 code 换取用户 openid。
 *
 * <p>术语：
 * <ul>
 *   <li>code2session = 微信官方接口，小程序端 wx.login 得到 code，服务端拿 code + AppID + AppSecret 换 openid</li>
 *   <li>openid = 用户在本小程序下的唯一标识</li>
 * </ul>
 *
 * <p>未配置 AppID（jlj.wechat.enabled=false）时不应调用本服务，
 * 由上层改用客户端本地 id 兜底。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WechatService {

    /** 微信 code2session 接口地址 */
    private static final String CODE2SESSION_URL = "https://api.weixin.qq.com/sns/jscode2session";

    private final WechatProperties wechatProperties;

    private final RestClient restClient = RestClient.create();

    /**
     * 用 code 换 openid。
     *
     * <p>调微信 code2session，成功返回 openid；微信返回 errcode 非 0 或无 openid 时抛业务异常。
     *
     * @param code wx.login 得到的临时凭证
     * @return 用户 openid
     */
    public String getOpenid(String code) {
        // 拼参调微信
        JsonNode body = restClient.get()
                .uri(CODE2SESSION_URL + "?appid={appid}&secret={secret}&js_code={code}&grant_type=authorization_code",
                        wechatProperties.getAppId(), wechatProperties.getAppSecret(), code)
                .retrieve()
                .body(JsonNode.class);

        // 微信异常：errcode 有值且非 0
        if (body == null || (body.hasNonNull("errcode") && body.get("errcode").asInt() != 0)) {
            String errmsg = body != null && body.hasNonNull("errmsg") ? body.get("errmsg").asText() : "未知错误";
            log.warn("微信 code2session 失败：{}", errmsg);
            throw new BizException("微信登录失败：" + errmsg);
        }

        // 兜底：拿不到 openid 也算失败
        JsonNode openidNode = body.get("openid");
        if (openidNode == null || openidNode.asText().isEmpty()) {
            throw new BizException("微信登录失败：未获取到 openid");
        }
        return openidNode.asText();
    }
}
