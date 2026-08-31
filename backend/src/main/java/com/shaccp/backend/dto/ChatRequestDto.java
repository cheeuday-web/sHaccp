package com.shaccp.backend.dto;

import lombok.Data;

import java.util.List;

@Data
public class ChatRequestDto {
    private List<ChatMessageDto> messages;
}
