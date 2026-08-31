package com.shaccp.backend.dto;

import lombok.Data;

@Data
public class ChatMessageDto {
    private String role;
    private String content;
}
