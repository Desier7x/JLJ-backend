package com.dazhihui.lingshou.common;

import lombok.Getter;

/**
 * 统一返回码枚举。
 *
 * <p>约定：0 表示成功，其余为各类失败。前端只需判断 code 是否为 0，
 * 具体 message 直接透传给用户或用于排查。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Getter
public enum ResultCode {

    /** 成功 */
    SUCCESS(0, "成功"),

    /** 参数校验失败 */
    PARAM_ERROR(1001, "参数错误"),

    /** 未登录或 token 失效 */
    UNAUTHORIZED(1002, "未登录或登录已过期"),

    /** 业务处理失败（可携带自定义 message） */
    BIZ_ERROR(2000, "业务处理失败"),

    /** 系统内部错误 */
    SYSTEM_ERROR(5000, "系统繁忙，请稍后再试");

    /** 返回码 */
    private final int code;

    /** 默认提示语 */
    private final String message;

    ResultCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
