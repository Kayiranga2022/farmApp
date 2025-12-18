package com.Farmmanagement.FarmManagementSystem.dto;

import lombok.*;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FarmDTO {
    private Long id;
    private String name;
    private Double areaInHectares;

    private Long ownerId;
    private String ownerFirstName;
    private String ownerLastName;

    private FarmProfileDTO profile;

    private Set<Long> cropIds;
    private Set<String> cropNames;
}
