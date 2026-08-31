package com.shaccp.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatResponseDto {
    private String content;
    private String action;
    private Map<String, Object> params;
}
