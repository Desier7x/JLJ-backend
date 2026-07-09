package com.dazhihui.lingshou.entity;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 用户 DO，对应 t_user 表。
 *
 * <p>字段类型全部使用包装类型（阿里规约：POJO 属性必须用包装类型），
 * 数值字段与库中 int 对应，主键与 bigint 对应。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
@Data
@TableName("t_user")
public class UserDO implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 主键 */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 用户唯一标识（微信 openid 或本地生成 id） */
    private String openid;

    /** 昵称 */
    private String nickname;

    /** 头像（emoji） */
    private String avatar;

    /** 等级 */
    private Integer level;

    /** 当前经验值 */
    private Integer exp;

    /** 银票（普通货币） */
    private Integer silver;

    /** 灵珠（高级货币） */
    private Integer pearls;

    /** 灵气（家园/修炼产出） */
    private Integer essence;

    /** 捆仙索数量（抓捕传说灵兽道具） */
    private Integer kunxianSuo;

    /** 逻辑删除标记：0 未删除，1 已删除 */
    @TableLogic
    private Integer deleted;

    /** 创建时间，插入时自动填充 */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    /** 更新时间，插入与更新时自动填充 */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
