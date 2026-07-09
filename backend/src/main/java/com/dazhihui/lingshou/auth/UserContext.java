package com.dazhihui.lingshou.auth;

/**
 * 当前登录用户上下文，基于 ThreadLocal 在一次请求内传递 userId。
 *
 * <p>由 {@link AuthInterceptor} 在请求进入时 set、请求结束时 remove，
 * Controller/Service 通过 {@link #getUserId()} 拿当前用户，避免层层传参。
 *
 * <p>注意：必须在拦截器 afterCompletion 里 remove，否则线程池复用会串数据（阿里规约强制）。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
public final class UserContext {

    private static final ThreadLocal<Long> USER_ID_HOLDER = new ThreadLocal<>();

    private UserContext() {
    }

    /**
     * 写入当前请求的用户主键。
     *
     * @param userId 用户主键
     */
    public static void setUserId(Long userId) {
        USER_ID_HOLDER.set(userId);
    }

    /**
     * 取当前请求的用户主键。
     *
     * @return 用户主键，未登录时为 null
     */
    public static Long getUserId() {
        return USER_ID_HOLDER.get();
    }

    /**
     * 清理 ThreadLocal，防止线程复用导致的数据串用与内存泄漏。
     */
    public static void clear() {
        USER_ID_HOLDER.remove();
    }
}
