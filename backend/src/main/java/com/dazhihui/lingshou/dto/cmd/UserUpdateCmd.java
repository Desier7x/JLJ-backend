package com.dazhihui.lingshou.dto.cmd;

import lombok.Data;

/**
 * 更新用户资料入参。仅允许改动昵称和头像，
 * 货币/等级/经验等成长数据不走这里（防止客户端直接改数值作弊）。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
public class UserUpdateCmd {

    /** 昵称 */
    private String nickname;

    /** 头像 emoji */
    private String avatar;
}
