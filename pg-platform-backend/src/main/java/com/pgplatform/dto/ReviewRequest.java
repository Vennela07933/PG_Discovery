package com.pgplatform.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRequest {
    @NotNull(message = "PG ID is required")
    private Long pgId;

    @NotNull(message = "Food rating is required")
    @Min(1) @Max(5)
    private Integer ratingFood;

    @NotNull(message = "Cleanliness rating is required")
    @Min(1) @Max(5)
    private Integer ratingCleanliness;

    @NotNull(message = "WiFi rating is required")
    @Min(1) @Max(5)
    private Integer ratingWifi;

    @NotNull(message = "Staff behavior rating is required")
    @Min(1) @Max(5)
    private Integer ratingStaff;

    private String comment;
    private boolean isAnonymous;
}
