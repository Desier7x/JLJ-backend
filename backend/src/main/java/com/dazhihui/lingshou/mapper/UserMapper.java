package com.dazhihui.lingshou.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dazhihui.lingshou.entity.UserDO;

/**
 * 用户 Mapper。基础 CRUD 由 MyBatis-Plus 的 {@link BaseMapper} 提供，
 * 需要复杂查询时再在此追加自定义方法 + XML。
 *
 * @author dazhihui
 * @since 2026-07-09
 */
public interface UserMapper extends BaseMapper<UserDO> {
}
