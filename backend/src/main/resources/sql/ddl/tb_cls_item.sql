-- 품목 마스터 테이블
CREATE TABLE IF NOT EXISTS tb_cls_item (
    item_cls_cd  VARCHAR(6)   NOT NULL,           -- 품목코드 (000001 형식 자동채번)
    item_cls_nm  VARCHAR(200) NOT NULL,            -- 품목명
    item_cls_spec VARCHAR(200),                    -- 규격
    item_cls_unit VARCHAR(50),                     -- 단위
    item_cls_type VARCHAR(50),                     -- 유형
    use_yn       CHAR(1)      NOT NULL DEFAULT 'Y',-- 사용여부
    reg_dt       TIMESTAMP    NOT NULL DEFAULT NOW(), -- 등록일시
    reg_user     VARCHAR(50),                      -- 등록자
    mod_dt       TIMESTAMP,                        -- 수정일시
    mod_user     VARCHAR(50),                      -- 수정자
    CONSTRAINT pk_tb_cls_item PRIMARY KEY (item_cls_cd)
);

COMMENT ON TABLE  tb_cls_item              IS '품목 마스터';
COMMENT ON COLUMN tb_cls_item.item_cls_cd  IS '품목코드';
COMMENT ON COLUMN tb_cls_item.item_cls_nm  IS '품목명';
COMMENT ON COLUMN tb_cls_item.item_cls_spec IS '규격';
COMMENT ON COLUMN tb_cls_item.item_cls_unit IS '단위';
COMMENT ON COLUMN tb_cls_item.item_cls_type IS '유형';
COMMENT ON COLUMN tb_cls_item.use_yn       IS '사용여부(Y/N)';
COMMENT ON COLUMN tb_cls_item.reg_dt       IS '등록일시';
COMMENT ON COLUMN tb_cls_item.reg_user     IS '등록자';
COMMENT ON COLUMN tb_cls_item.mod_dt       IS '수정일시';
COMMENT ON COLUMN tb_cls_item.mod_user     IS '수정자';
