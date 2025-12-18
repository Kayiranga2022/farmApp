package com.Farmmanagement.FarmManagementSystem.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CropDTO {
    private Long id;
    private String name;
    private String variety;
}
