package com.shaccp.backend.service;

import com.shaccp.backend.dto.ClsItemDto;
import com.shaccp.backend.mapper.ClsItemMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClsItemService {

    private final ClsItemMapper clsItemMapper;

    public List<ClsItemDto> getClsItemList(ClsItemDto param) {
        return clsItemMapper.selectClsItemList(param);
    }

    @Transactional
    public void saveClsItem(ClsItemDto dto) {
        if (dto.isNewRecord()) {
            dto.setItemClsCd(clsItemMapper.selectNextItemClsCd());
            clsItemMapper.insertClsItem(dto);
        } else {
            clsItemMapper.updateClsItem(dto);
        }
    }

    @Transactional
    public void saveClsItemList(List<ClsItemDto> list) {
        for (ClsItemDto dto : list) {
            saveClsItem(dto);
        }
    }

    @Transactional
    public void deleteClsItem(String itemClsCd) {
        clsItemMapper.deleteClsItem(itemClsCd);
    }
}
