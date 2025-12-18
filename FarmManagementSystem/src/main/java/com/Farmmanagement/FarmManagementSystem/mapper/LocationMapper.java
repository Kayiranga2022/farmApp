package com.Farmmanagement.FarmManagementSystem.mapper;

import com.Farmmanagement.FarmManagementSystem.dto.LocationDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Location;

public class LocationMapper {

    public static LocationDTO toDTO(Location l) {
        if (l == null) return null;

        return LocationDTO.builder()
                .id(l.getId())
                .name(l.getName())
                .type(l.getType())
                .code(l.getCode())
                .parentId(l.getParent() != null ? l.getParent().getId() : null)
                .parentName(l.getParent() != null ? l.getParent().getName() : null)
                .build();
    }
}
