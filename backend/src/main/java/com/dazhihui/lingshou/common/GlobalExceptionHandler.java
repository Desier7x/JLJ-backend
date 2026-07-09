package com.dazhihui.lingshou.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理：把各类异常收敛成统一的 {@link Result}，避免把堆栈直接吐给前端。
 *
 * <p>三类处理：
 * <ol>
 *   <li>BizException —— 可预期业务失败，原样透出 code + message</li>
 *   <li>参数校验异常 —— 取第一条字段错误提示</li>
 *   <li>兜底 Throwable —— 记 error 日志，对外只回「系统繁忙」</li>
 * </ol>
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 处理业务异常。
     *
     * @param ex 业务异常
     * @return 携带业务码与提示语的失败响应
     */
    @ExceptionHandler(BizException.class)
    public Result<Void> handleBizException(BizException ex) {
        // 业务失败是预期内的，warn 即可，不用打堆栈
        log.warn("业务异常 code={}, message={}", ex.getCode(), ex.getMessage());
        return Result.fail(ex.getCode(), ex.getMessage());
    }

    /**
     * 处理 @Valid 参数校验失败，取第一条字段错误。
     *
     * @param ex 参数校验异常
     * @return 参数错误响应
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Void> handleValidException(MethodArgumentNotValidException ex) {
        FieldError fieldError = ex.getBindingResult().getFieldError();
        String message = fieldError != null ? fieldError.getDefaultMessage() : ResultCode.PARAM_ERROR.getMessage();
        return Result.fail(ResultCode.PARAM_ERROR.getCode(), message);
    }

    /**
     * 兜底处理所有未捕获异常。
     *
     * @param ex 未知异常
     * @return 系统错误响应
     */
    @ExceptionHandler(Throwable.class)
    public Result<Void> handleThrowable(Throwable ex) {
        // 未预期异常，打全堆栈方便排查
        log.error("系统异常", ex);
        return Result.fail(ResultCode.SYSTEM_ERROR);
    }
}
