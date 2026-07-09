-- 灵兽传说 数据库建表脚本
-- 使用方式：mysql -u root < schema.sql

CREATE DATABASE IF NOT EXISTS `lingshou`
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_general_ci;

USE `lingshou`;

-- ----------------------------
-- 用户表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `t_user`
(
    `id`           BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    `openid`       VARCHAR(64)  NOT NULL COMMENT '用户唯一标识（微信 openid 或本地生成 id）',
    `nickname`     VARCHAR(64)  NOT NULL DEFAULT '驯兽师' COMMENT '昵称',
    `avatar`       VARCHAR(32)  NOT NULL DEFAULT '🐉' COMMENT '头像（emoji）',
    `level`        INT          NOT NULL DEFAULT 1 COMMENT '等级',
    `exp`          INT          NOT NULL DEFAULT 0 COMMENT '当前经验值',
    `silver`       INT          NOT NULL DEFAULT 100 COMMENT '银票（普通货币）',
    `pearls`       INT          NOT NULL DEFAULT 10 COMMENT '灵珠（高级货币）',
    `essence`      INT          NOT NULL DEFAULT 0 COMMENT '灵气（家园/修炼产出）',
    `kunxian_suo`  INT          NOT NULL DEFAULT 3 COMMENT '捆仙索数量（抓捕传说灵兽道具）',
    `deleted`      TINYINT      NOT NULL DEFAULT 0 COMMENT '逻辑删除：0 未删除，1 已删除',
    `create_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='用户表';
