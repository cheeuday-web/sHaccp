package com.shaccp.backend.controller;

import com.shaccp.backend.dto.ClsItemDto;
import com.shaccp.backend.service.ClsItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/basic/clsitem")
@RequiredArgsConstructor
public class ClsItemController {

    private final ClsItemService clsItemService;

    @GetMapping("/list")
    public ResponseEntity<List<ClsItemDto>> getList(
            @RequestParam(required = false) String itemClsCd,
            @RequestParam(required = false) String itemClsNm,
            @RequestParam(required = false) String itemClsSpec,
            @RequestParam(required = false) String useYn,
            @RequestParam(required = false) String regDtFrom,
            @RequestParam(required = false) String regDtTo,
            @RequestParam(required = false) String updDtFrom,
            @RequestParam(required = false) String updDtTo) {
        ClsItemDto param = new ClsItemDto();
        param.setItemClsCd(itemClsCd);
        param.setItemClsNm(itemClsNm);
        param.setItemClsSpec(itemClsSpec);
        param.setUseYn(useYn);
        param.setRegDtFrom(regDtFrom);
        param.setRegDtTo(regDtTo);
        param.setUpdDtFrom(updDtFrom);
        param.setUpdDtTo(updDtTo);
        return ResponseEntity.ok(clsItemService.getClsItemList(param));
    }

    @PostMapping("/save")
    public ResponseEntity<Void> saveList(@RequestBody List<ClsItemDto> list) {
        clsItemService.saveClsItemList(list);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{itemClsCd}")
    public ResponseEntity<Void> delete(@PathVariable String itemClsCd) {
        clsItemService.deleteClsItem(itemClsCd);
        return ResponseEntity.ok().build();
    }
}
