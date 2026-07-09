package com.dazhihui.lingshou.dto.cmd;

import lombok.Data;

/**
 * 登录入参。
 *
 * <p>openid 来源优先级（从高到低）：
 * <ul>
 *   <li>wxOpenid —— 微信云托管 callContainer 调用时由微信自动注入的 X-WX-OPENID 请求头，
 *       由 Controller 从请求头写入，前端无需（也不应）自己传（推荐，免 AppSecret）</li>
 *   <li>code —— wx.login 拿到的临时凭证，微信登录开启时用它换 openid</li>
 *   <li>localId —— 客户端本地生成的唯一 id，兜底用（对应老逻辑的 local_user_xxx）</li>
 * </ul>
 * nickname/avatar 为首次登录时的初始资料，已存在的用户不会被覆盖。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
public class LoginCmd {

    /**
     * 微信云托管注入的真实 openid（来自 X-WX-OPENID 请求头）。
     * 由 Controller 从请求头写入，非前端传参。
     */
    private String wxOpenid;

    /** wx.login 临时凭证（微信登录开启时必填） */
    private String code;

    /** 客户端本地唯一 id（微信登录未开启时兜底） */
    private String localId;

    /** 昵称（首次登录时写入） */
    private String nickname;

    /** 头像 emoji（首次登录时写入） */
    private String avatar;
}
