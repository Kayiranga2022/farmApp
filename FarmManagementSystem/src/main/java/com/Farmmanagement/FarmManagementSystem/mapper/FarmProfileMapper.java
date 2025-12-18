package com.Farmmanagement.FarmManagementSystem.mapper;

import com.Farmmanagement.FarmManagementSystem.dto.FarmProfileDTO;
import com.Farmmanagement.FarmManagementSystem.entity.FarmProfile;

public class FarmProfileMapper {

    public static FarmProfileDTO toDTO(FarmProfile profile) {
        if (profile == null) return null;
        return FarmProfileDTO.builder()
                .id(profile.getId())
                .soilType(profile.getSoilType())
                .irrigationType(profile.getIrrigationType())
                .notes(profile.getNotes())
                .build();
    }

    public static FarmProfile toEntity(FarmProfileDTO dto, FarmProfile existing) {
        if (dto == null) return null;
        if (existing == null) existing = new FarmProfile();
        existing.setSoilType(dto.getSoilType());
        existing.setIrrigationType(dto.getIrrigationType());
        existing.setNotes(dto.getNotes());
        return existing;
    }
}
