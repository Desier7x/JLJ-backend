package com.dazhihui.lingshou.common;

import lombok.Getter;

/**
 * 业务异常。Service 层遇到可预期的业务失败（如银票不足、灵兽不存在）时抛出，
 * 由 {@link GlobalExceptionHandler} 统一转成 {@link Result} 返回，
 * message 会直接展示给用户，所以要写人话。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Getter
public class BizException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    /** 返回码 */
    private final int code;

    public BizException(String message) {
        super(message);
        this.code = ResultCode.BIZ_ERROR.getCode();
    }

    public BizException(ResultCode resultCode) {
        super(resultCode.getMessage());
        this.code = resultCode.getCode();
    }

    public BizException(int code, String message) {
        super(message);
        this.code = code;
    }
}
