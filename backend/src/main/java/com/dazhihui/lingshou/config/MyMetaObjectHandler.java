package com.dazhihui.lingshou.config;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import org.apache.ibatis.reflection.MetaObject;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * MyBatis-Plus 自动填充：插入时补 createTime/updateTime，更新时补 updateTime。
 *
 * <p>配合 UserDO 上的 {@code @TableField(fill = ...)} 生效，
 * 业务代码就不用每次手动 set 时间了。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Component
public class MyMetaObjectHandler implements MetaObjectHandler {

    /** 创建时间字段名 */
    private static final String FIELD_CREATE_TIME = "createTime";

    /** 更新时间字段名 */
    private static final String FIELD_UPDATE_TIME = "updateTime";

    @Override
    public void insertFill(MetaObject metaObject) {
        LocalDateTime now = LocalDateTime.now();
        this.strictInsertFill(metaObject, FIELD_CREATE_TIME, LocalDateTime.class, now);
        this.strictInsertFill(metaObject, FIELD_UPDATE_TIME, LocalDateTime.class, now);
    }

    @Override
    public void updateFill(MetaObject metaObject) {
        this.strictUpdateFill(metaObject, FIELD_UPDATE_TIME, LocalDateTime.class, LocalDateTime.now());
    }
}
