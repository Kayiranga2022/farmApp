package com.Farmmanagement.FarmManagementSystem.mapper;

import com.Farmmanagement.FarmManagementSystem.dto.FarmDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Crop;
import com.Farmmanagement.FarmManagementSystem.entity.Farm;

import java.util.stream.Collectors;

public class FarmMapper {

    public static FarmDTO toDTO(Farm farm) {
        if (farm == null) return null;

        return FarmDTO.builder()
                .id(farm.getId())
                .name(farm.getName())
                .areaInHectares(farm.getAreaInHectares())
                .ownerId(farm.getOwner() != null ? farm.getOwner().getId() : null)
                .ownerFirstName(farm.getOwner() != null ? farm.getOwner().getFirstName() : null)
                .ownerLastName(farm.getOwner() != null ? farm.getOwner().getLastName() : null)
                .profile(FarmProfileMapper.toDTO(farm.getProfile()))
                .cropIds(farm.getCrops() != null ? farm.getCrops().stream().map(Crop::getId).collect(Collectors.toSet()) : null)
                .cropNames(farm.getCrops() != null ? farm.getCrops().stream().map(Crop::getName).collect(Collectors.toSet()) : null)
                .build();
    }

    public static Farm toEntity(FarmDTO dto, Farm existingFarm) {
        if (dto == null) return null;

        if (existingFarm == null) existingFarm = new Farm();
        existingFarm.setName(dto.getName());
        existingFarm.setAreaInHectares(dto.getAreaInHectares());
        // Owner, profile, and crops should be set in controller
        return existingFarm;
    }
}
