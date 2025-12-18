package com.Farmmanagement.FarmManagementSystem.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LocationRequestDTO {
    private String name;
    private String type;
    private String code;
    private Long parentId; // frontend will send parent ID only
}
