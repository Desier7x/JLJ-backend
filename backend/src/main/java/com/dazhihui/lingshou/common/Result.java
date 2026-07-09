package com.dazhihui.lingshou.common;

import lombok.Data;

import java.io.Serializable;

/**
 * 统一响应包装。所有 Controller 出参都套一层 Result，前端固定按
 * {@code code / message / data} 三段式解析。
 *
 * @param <T> 业务数据类型
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
public class Result<T> implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 返回码，0 为成功 */
    private Integer code;

    /** 提示语 */
    private String message;

    /** 业务数据，失败时通常为 null */
    private T data;

    public Result() {
    }

    public Result(Integer code, String message, T data) {
        this.code = code;
        this.message = message;
        this.data = data;
    }

    /**
     * 成功且带数据。
     *
     * @param data 业务数据
     * @param <T>  数据类型
     * @return 成功响应
     */
    public static <T> Result<T> success(T data) {
        return new Result<>(ResultCode.SUCCESS.getCode(), ResultCode.SUCCESS.getMessage(), data);
    }

    /**
     * 成功但无数据（如更新、删除类接口）。
     *
     * @param <T> 数据类型
     * @return 成功响应
     */
    public static <T> Result<T> success() {
        return success(null);
    }

    /**
     * 失败，指定返回码与提示语。
     *
     * @param code    返回码
     * @param message 提示语
     * @param <T>     数据类型
     * @return 失败响应
     */
    public static <T> Result<T> fail(int code, String message) {
        return new Result<>(code, message, null);
    }

    /**
     * 失败，基于返回码枚举。
     *
     * @param resultCode 返回码枚举
     * @param <T>        数据类型
     * @return 失败响应
     */
    public static <T> Result<T> fail(ResultCode resultCode) {
        return new Result<>(resultCode.getCode(), resultCode.getMessage(), null);
    }
}
