package com.shaccp.backend.service;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.core.JsonValue;
import com.anthropic.errors.AnthropicServiceException;
import com.anthropic.models.messages.ContentBlock;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Tool;
import com.shaccp.backend.dto.ChatMessageDto;
import com.shaccp.backend.dto.ChatRequestDto;
import com.shaccp.backend.dto.ChatResponseDto;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Service
public class ChatService {

    private static final String CLICK_QUERY_TOOL = "click_query_button";
    private static final String CREATE_ITEM_TOOL = "create_item";
    private static final String DELETE_ITEM_TOOL = "delete_item";

    private final AnthropicClient client = AnthropicOkHttpClient.fromEnv();

    public ChatResponseDto send(ChatRequestDto request) {
        if (System.getenv("ANTHROPIC_API_KEY") == null || System.getenv("ANTHROPIC_API_KEY").isBlank()) {
            throw new IllegalStateException("서버에 ANTHROPIC_API_KEY가 설정되어 있지 않습니다.");
        }

        Tool clickQueryTool = Tool.builder()
                .name(CLICK_QUERY_TOOL)
                .description("품목분류마스터(clsitem01) 화면의 조회 버튼을 클릭하여 목록을 다시 조회합니다. " +
                        "사용자가 조회나 검색을 요청하면 이 도구를 호출하세요. " +
                        "사용자가 품목코드/품목명/품목규격/사용여부 조건을 함께 말하면 해당 값을 채워서 호출하고, 없으면 비워두세요. " +
                        "사용자가 '전체', '모든 항목', '전체조회'처럼 조건 없이 전체 목록을 보고 싶다고 하면 " +
                        "showAll을 true로 설정하고 나머지 조건은 비워서 호출하세요 - 이 경우 화면에 남아있는 기존 검색 조건도 모두 초기화됩니다.")
                .inputSchema(Tool.InputSchema.builder()
                        .properties(Tool.InputSchema.Properties.builder()
                                .putAdditionalProperty("itemClsCd", JsonValue.from(Map.of(
                                        "type", "string", "description", "검색할 품목코드(부분 일치)")))
                                .putAdditionalProperty("itemClsNm", JsonValue.from(Map.of(
                                        "type", "string", "description", "검색할 품목명(부분 일치)")))
                                .putAdditionalProperty("itemClsSpec", JsonValue.from(Map.of(
                                        "type", "string", "description", "검색할 품목규격(부분 일치)")))
                                .putAdditionalProperty("useYn", JsonValue.from(Map.of(
                                        "type", "string", "description", "검색할 사용여부. 'Y'(사용) 또는 'N'(미사용) 중 하나만 입력")))
                                .putAdditionalProperty("showAll", JsonValue.from(Map.of(
                                        "type", "boolean", "description", "true이면 모든 검색조건을 초기화하고 전체 목록을 조회합니다.")))
                                .putAdditionalProperty("regDtFrom", JsonValue.from(Map.of(
                                        "type", "string", "description",
                                        "등록일시 검색 시작 (YYYY-MM-DD 또는 특정 시각까지 필요하면 YYYY-MM-DD HH:MI:SS)")))
                                .putAdditionalProperty("regDtTo", JsonValue.from(Map.of(
                                        "type", "string", "description",
                                        "등록일시 검색 종료. 날짜만(YYYY-MM-DD) 주면 그날 끝까지 포함, " +
                                        "'~시 이전'처럼 특정 시각이 언급되면 YYYY-MM-DD HH:MI:SS로 그 시각 직전까지 조회")))
                                .putAdditionalProperty("updDtFrom", JsonValue.from(Map.of(
                                        "type", "string", "description",
                                        "수정일시 검색 시작 (YYYY-MM-DD 또는 특정 시각까지 필요하면 YYYY-MM-DD HH:MI:SS)")))
                                .putAdditionalProperty("updDtTo", JsonValue.from(Map.of(
                                        "type", "string", "description",
                                        "수정일시 검색 종료. 날짜만(YYYY-MM-DD) 주면 그날 끝까지 포함, " +
                                        "'~시 이전'처럼 특정 시각이 언급되면 YYYY-MM-DD HH:MI:SS로 그 시각 직전까지 조회")))
                                .build())
                        .build())
                .build();

        Tool createItemTool = Tool.builder()
                .name(CREATE_ITEM_TOOL)
                .description("품목분류마스터(clsitem01)에 새 품목을 신규 등록합니다. 품목코드는 서버가 자동 채번하므로 입력받지 마세요. " +
                        "품목명과 품목규격은 필수이며 사용자가 말하지 않았다면 이 도구를 호출하지 말고 먼저 물어보세요. " +
                        "분류레벨을 말하지 않으면 대분류(1)로, 사용여부를 말하지 않으면 Y로 간주하고 호출하세요.")
                .inputSchema(Tool.InputSchema.builder()
                        .properties(Tool.InputSchema.Properties.builder()
                                .putAdditionalProperty("itemClsNm", JsonValue.from(Map.of(
                                        "type", "string", "description", "등록할 품목명")))
                                .putAdditionalProperty("itemClsSpec", JsonValue.from(Map.of(
                                        "type", "string", "description", "등록할 품목규격")))
                                .putAdditionalProperty("itemClsLvl", JsonValue.from(Map.of(
                                        "type", "integer", "description",
                                        "분류레벨 1(대분류)/2(중분류)/3(소분류). 언급 없으면 1")))
                                .putAdditionalProperty("useYn", JsonValue.from(Map.of(
                                        "type", "string", "description", "사용여부 'Y' 또는 'N'. 언급 없으면 'Y'")))
                                .putAdditionalProperty("upperItemClsCd", JsonValue.from(Map.of(
                                        "type", "string", "description", "상위분류코드(중/소분류일 때, 알고 있으면)")))
                                .build())
                        .required(java.util.List.of("itemClsNm", "itemClsSpec"))
                        .build())
                .build();

        Tool deleteItemTool = Tool.builder()
                .name(DELETE_ITEM_TOOL)
                .description("품목분류마스터(clsitem01)에서 기존 품목을 삭제합니다. 품목코드를 알고 있으면 itemClsCd에 채우고, " +
                        "모르고 품목명만 알면 itemClsNm에 채워서 호출하세요. 실제 삭제 전 사용자 확인 절차가 추가로 진행됩니다.")
                .inputSchema(Tool.InputSchema.builder()
                        .properties(Tool.InputSchema.Properties.builder()
                                .putAdditionalProperty("itemClsCd", JsonValue.from(Map.of(
                                        "type", "string", "description", "삭제할 품목코드")))
                                .putAdditionalProperty("itemClsNm", JsonValue.from(Map.of(
                                        "type", "string", "description", "삭제할 품목명(코드를 모를 때)")))
                                .build())
                        .build())
                .build();

        MessageCreateParams.Builder builder = MessageCreateParams.builder()
                .model("claude-opus-5")
                .maxTokens(16000L)
                .system("당신은 sHACCP 품목분류마스터 화면을 돕는 AI 어시스턴트입니다. 오늘 날짜는 " + LocalDate.now() + "입니다. " +
                        "사용자가 조회 버튼을 눌러달라고 요청하거나 " +
                        "품목코드/품목명/품목규격/사용여부로 검색해달라고 요청하거나, 등록일시나 수정일시 조건(예: 오늘, 이번 주, 특정 날짜 이후, " +
                        "'오늘 10시 이전', '14시부터' 처럼 시각이 포함된 조건)으로 검색해달라고 요청하거나, 전체 목록을 보고 싶다고 하면 " +
                        CLICK_QUERY_TOOL + " 도구를 호출하세요. " +
                        "날짜만 언급되면 오늘 날짜를 기준으로 YYYY-MM-DD 형식으로, 시각까지 언급되면 YYYY-MM-DD HH:MI:SS 형식으로 " +
                        "변환해서 regDtFrom/regDtTo/updDtFrom/updDtTo에 채우세요. " +
                        "사용자가 새 품목을 등록/추가해달라고 하면 " + CREATE_ITEM_TOOL + " 도구를 호출하세요. " +
                        "사용자가 품목을 삭제해달라고 하면 " + DELETE_ITEM_TOOL + " 도구를 호출하세요.")
                .addTool(clickQueryTool)
                .addTool(createItemTool)
                .addTool(deleteItemTool);

        for (ChatMessageDto m : request.getMessages()) {
            if ("assistant".equals(m.getRole())) {
                builder.addAssistantMessage(m.getContent());
            } else {
                builder.addUserMessage(m.getContent());
            }
        }

        try {
            Message response = client.messages().create(builder.build());

            StringBuilder textBuilder = new StringBuilder();
            String action = null;
            Map<String, Object> params = null;

            for (ContentBlock block : response.content()) {
                if (block.text().isPresent()) {
                    textBuilder.append(block.text().get().text());
                }
                if (block.toolUse().isPresent()) {
                    String toolName = block.toolUse().get().name();
                    @SuppressWarnings("unchecked")
                    Map<String, Object> input = block.toolUse().get()._input().convert(Map.class);
                    params = input != null ? new HashMap<>(input) : new HashMap<>();

                    if (CLICK_QUERY_TOOL.equals(toolName)) {
                        action = "CLICK_QUERY";
                    } else if (CREATE_ITEM_TOOL.equals(toolName)) {
                        action = "CREATE_ITEM";
                        params.putIfAbsent("itemClsLvl", 1);
                        if (isBlank(params.get("useYn"))) {
                            params.put("useYn", "Y");
                        }
                    } else if (DELETE_ITEM_TOOL.equals(toolName)) {
                        action = "DELETE_ITEM";
                    }
                }
            }
            if (textBuilder.isEmpty() && action != null) {
                textBuilder.append(defaultMessage(action, params));
            }

            return new ChatResponseDto(textBuilder.toString(), action, params);
        } catch (AnthropicServiceException e) {
            throw new IllegalStateException("AI 응답 생성 중 오류가 발생했습니다: " + e.getMessage(), e);
        }
    }

    private String defaultMessage(String action, Map<String, Object> params) {
        return switch (action) {
            case "CLICK_QUERY" -> Boolean.TRUE.equals(params.get("showAll")) ? "전체 목록을 조회했습니다." : "조회되었습니다.";
            case "CREATE_ITEM" -> "품목을 등록했습니다.";
            case "DELETE_ITEM" -> "삭제를 진행합니다.";
            default -> "처리되었습니다.";
        };
    }

    private boolean isBlank(Object value) {
        return value == null || value.toString().isBlank();
    }
}
