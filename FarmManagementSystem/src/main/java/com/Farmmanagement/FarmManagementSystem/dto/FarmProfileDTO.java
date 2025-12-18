package com.Farmmanagement.FarmManagementSystem.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FarmProfileDTO {
    private Long id;
    private String soilType;
    private String irrigationType;
    private String notes;
}
