package com.dazhihui.lingshou.controller;

import com.dazhihui.lingshou.common.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 健康检查入口。不依赖数据库，用于确认服务是否正常启动。该路径在白名单内，无需 token。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@RestController
@RequestMapping("/api/ping")
public class PingController {

    /**
     * 存活探针。
     *
     * @return 固定返回 pong
     */
    @GetMapping
    public Result<String> ping() {
        return Result.success("pong");
    }
}
