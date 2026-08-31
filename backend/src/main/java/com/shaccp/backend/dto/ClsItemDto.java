package com.shaccp.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ClsItemDto {
    private String  itemClsCd;
    private String  itemClsNm;
    private Integer itemClsLvl;
    private String  itemClsSpec;
    private String  upperItemClsCd;
    private Integer sortSeq;
    private String  useYn;
    private String  regDt;
    private String  regUserId;
    private String  updDt;
    private String  updUserId;
    private boolean newRecord;

    // 조회조건 전용 (등록일시/수정일시 범위 검색, YYYY-MM-DD)
    private String  regDtFrom;
    private String  regDtTo;
    private String  updDtFrom;
    private String  updDtTo;
}
