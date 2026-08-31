package com.shaccp.backend.mapper;

import com.shaccp.backend.dto.ClsItemDto;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface ClsItemMapper {
    List<ClsItemDto> selectClsItemList(ClsItemDto param);
    String selectNextItemClsCd();
    int insertClsItem(ClsItemDto dto);
    int updateClsItem(ClsItemDto dto);
    int deleteClsItem(String itemClsCd);
}
