package com.Farmmanagement.FarmManagementSystem.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LocationDTO {

    private Long id;
    private String name;
    private String type;
    private String code;

    private Long parentId;
    private String parentName;
}
