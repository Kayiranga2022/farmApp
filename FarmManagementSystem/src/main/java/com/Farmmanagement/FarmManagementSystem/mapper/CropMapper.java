package com.Farmmanagement.FarmManagementSystem.mapper;

import com.Farmmanagement.FarmManagementSystem.dto.CropDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Crop;

public class CropMapper {

    public static CropDTO toDTO(Crop crop) {
        if (crop == null) return null;
        return CropDTO.builder()
                .id(crop.getId())
                .name(crop.getName())
                .variety(crop.getVariety())
                .build();
    }

    public static Crop toEntity(CropDTO dto, Crop existing) {
        if (dto == null) return null;
        if (existing == null) existing = new Crop();
        existing.setName(dto.getName());
        existing.setVariety(dto.getVariety());
        return existing;
    }
}
