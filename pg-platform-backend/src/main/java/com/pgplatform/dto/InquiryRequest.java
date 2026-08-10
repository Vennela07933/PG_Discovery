package com.pgplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InquiryRequest {
    @NotNull(message = "PG ID is required")
    private Long pgId;

    @NotBlank(message = "Inquiry message is required")
    private String message;
}
