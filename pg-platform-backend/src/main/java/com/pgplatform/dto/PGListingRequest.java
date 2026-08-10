package com.pgplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Data
public class PGListingRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "City is required")
    private String city;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private String description;

    @NotNull(message = "Total beds is required")
    private Integer totalBeds;

    @NotNull(message = "Available beds is required")
    private Integer availableBeds;

    private BigDecimal rentMin;
    private BigDecimal rentMax;

    private String foodType; // VEG, NON_VEG, BOTH
    private String genderType; // BOYS, GIRLS, CO_ED
    private String roomType; // SINGLE, DOUBLE, SHARING

    private Set<String> amenities;
    
    private List<String> photoUrls;
}
