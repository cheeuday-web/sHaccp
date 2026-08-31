package com.shaccp.backend.controller;

import com.shaccp.backend.dto.ChatRequestDto;
import com.shaccp.backend.dto.ChatResponseDto;
import com.shaccp.backend.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping("/send")
    public ResponseEntity<ChatResponseDto> send(@RequestBody ChatRequestDto request) {
        return ResponseEntity.ok(chatService.send(request));
    }
}
