package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.dto.FarmDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Crop;
import com.Farmmanagement.FarmManagementSystem.entity.FarmProfile;
import com.Farmmanagement.FarmManagementSystem.entity.Farm;
import com.Farmmanagement.FarmManagementSystem.mapper.FarmMapper;
import com.Farmmanagement.FarmManagementSystem.mapper.FarmProfileMapper;
import com.Farmmanagement.FarmManagementSystem.repository.CropRepository;
import com.Farmmanagement.FarmManagementSystem.repository.FarmProfileRepository;
import com.Farmmanagement.FarmManagementSystem.repository.FarmRepository;
import com.Farmmanagement.FarmManagementSystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/farms")
@RequiredArgsConstructor
public class FarmController {

    private final FarmRepository farmRepository;
    private final UserRepository userRepository;
    private final CropRepository cropRepository;
    private final FarmProfileRepository profileRepository;

    // ================= CREATE FARM (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PostMapping
    public ResponseEntity<FarmDTO> createFarm(@RequestBody FarmDTO dto) {
        Farm farm = new Farm();
        farm.setName(dto.getName());
        farm.setAreaInHectares(dto.getAreaInHectares());

        if (dto.getOwnerId() != null) {
            userRepository.findById(dto.getOwnerId()).ifPresent(farm::setOwner);
        }

        if (dto.getProfile() != null) {
            FarmProfile profile = FarmProfileMapper.toEntity(dto.getProfile(), null);
            profileRepository.save(profile);
            farm.setProfile(profile);
        }

        if (dto.getCropIds() != null) {
            Set<Crop> crops = dto.getCropIds().stream()
                    .map(cropRepository::findById)
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .collect(Collectors.toSet());
            farm.setCrops(crops);
        }

        Farm saved = farmRepository.save(farm);
        return ResponseEntity.status(HttpStatus.CREATED).body(FarmMapper.toDTO(saved));
    }

    // ================= LIST FARMS (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping
    public Page<FarmDTO> getAllFarms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "id") String sortBy
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return farmRepository.findAll(pageable).map(FarmMapper::toDTO);
    }

    // ================= GET FARM BY ID (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/{id}")
    public ResponseEntity<FarmDTO> getFarmById(@PathVariable Long id) {
        return farmRepository.findById(id)
                .map(FarmMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= UPDATE FARM (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<FarmDTO> updateFarm(@PathVariable Long id, @RequestBody FarmDTO dto) {
        return farmRepository.findById(id).map(existing -> {
            existing.setName(dto.getName());
            existing.setAreaInHectares(dto.getAreaInHectares());

            if (dto.getOwnerId() != null) {
                userRepository.findById(dto.getOwnerId()).ifPresent(existing::setOwner);
            }

            if (dto.getProfile() != null) {
                FarmProfile profile = existing.getProfile();
                if (profile == null) profile = new FarmProfile();
                profile = FarmProfileMapper.toEntity(dto.getProfile(), profile);
                profileRepository.save(profile);
                existing.setProfile(profile);
            }

            if (dto.getCropIds() != null) {
                Set<Crop> crops = dto.getCropIds().stream()
                        .map(cropRepository::findById)
                        .filter(Optional::isPresent)
                        .map(Optional::get)
                        .collect(Collectors.toSet());
                existing.setCrops(crops);
            }

            Farm saved = farmRepository.save(existing);
            return ResponseEntity.ok(FarmMapper.toDTO(saved));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ================= DELETE FARM (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFarm(@PathVariable Long id) {
        if (!farmRepository.existsById(id)) return ResponseEntity.notFound().build();
        farmRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
