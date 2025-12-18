package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.dto.FarmProfileDTO;
import com.Farmmanagement.FarmManagementSystem.entity.FarmProfile;
import com.Farmmanagement.FarmManagementSystem.mapper.FarmProfileMapper;
import com.Farmmanagement.FarmManagementSystem.repository.FarmProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cropProfiles")
@RequiredArgsConstructor
public class FarmProfileController {

    private final FarmProfileRepository profileRepository;

    // ================= CREATE (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public ResponseEntity<FarmProfileDTO> create(@RequestBody FarmProfileDTO dto) {
        FarmProfile profile = FarmProfileMapper.toEntity(dto, null);
        profileRepository.save(profile);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(FarmProfileMapper.toDTO(profile));
    }

    // ================= LIST (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping
    public Page<FarmProfileDTO> list(Pageable pageable) {
        return profileRepository.findAll(pageable).map(FarmProfileMapper::toDTO);
    }

    // ================= GET SINGLE (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/{id}")
    public ResponseEntity<FarmProfileDTO> get(@PathVariable Long id) {
        return profileRepository.findById(id)
                .map(FarmProfileMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= UPDATE (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<FarmProfileDTO> update(@PathVariable Long id, @RequestBody FarmProfileDTO dto) {
        return profileRepository.findById(id).map(existing -> {
            existing = FarmProfileMapper.toEntity(dto, existing);
            profileRepository.save(existing);
            return ResponseEntity.ok(FarmProfileMapper.toDTO(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ================= DELETE (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!profileRepository.existsById(id)) return ResponseEntity.notFound().build();
        profileRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ================= SEARCH BY SOIL (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/search/by-soil")
    public ResponseEntity<List<FarmProfileDTO>> searchBySoil(@RequestParam String soilType) {
        List<FarmProfileDTO> result = profileRepository.findBySoilTypeContainingIgnoreCase(soilType)
                .stream().map(FarmProfileMapper::toDTO).toList();
        if (result.isEmpty()) return ResponseEntity.noContent().build();
        return ResponseEntity.ok(result);
    }
}
