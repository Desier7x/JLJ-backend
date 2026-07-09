package com.dazhihui.lingshou.dto.vo;

import lombok.Data;

/**
 * 用户资料出参，对应小程序里的 userInfo 结构。
 * 只暴露前端需要的字段，不带 openid、deleted、时间戳等内部字段。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
public class UserVO {

    /** 用户主键 */
    private Long id;

    /** 昵称 */
    private String nickname;

    /** 头像 emoji */
    private String avatar;

    /** 等级 */
    private Integer level;

    /** 当前经验值 */
    private Integer exp;

    /** 银票 */
    private Integer silver;

    /** 灵珠 */
    private Integer pearls;

    /** 灵气 */
    private Integer essence;

    /** 捆仙索数量 */
    private Integer kunxianSuo;
}
