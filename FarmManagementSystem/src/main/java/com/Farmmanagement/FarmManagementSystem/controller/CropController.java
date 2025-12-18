package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.dto.CropDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Crop;
import com.Farmmanagement.FarmManagementSystem.mapper.CropMapper;
import com.Farmmanagement.FarmManagementSystem.repository.CropRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/crops")
@RequiredArgsConstructor
public class CropController {

    private final CropRepository cropRepository;

    // ================= CREATE CROP (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<CropDTO> create(@RequestBody CropDTO dto) {
        if (cropRepository.existsByName(dto.getName())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        Crop crop = CropMapper.toEntity(dto, null);
        cropRepository.save(crop);
        return ResponseEntity.status(HttpStatus.CREATED).body(CropMapper.toDTO(crop));
    }

    // ================= LIST CROPS (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping
    public Page<CropDTO> getAll(@RequestParam(defaultValue = "0") int page,
                                @RequestParam(defaultValue = "5") int size,
                                @RequestParam(defaultValue = "id") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return cropRepository.findAll(pageable).map(CropMapper::toDTO);
    }

    // ================= GET CROP BY ID (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/{id}")
    public ResponseEntity<CropDTO> getById(@PathVariable Long id) {
        return cropRepository.findById(id)
                .map(CropMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= UPDATE CROP (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<CropDTO> update(@PathVariable Long id, @RequestBody CropDTO dto) {
        return cropRepository.findById(id)
                .map(existing -> {
                    existing = CropMapper.toEntity(dto, existing);
                    cropRepository.save(existing);
                    return ResponseEntity.ok(CropMapper.toDTO(existing));
                }).orElse(ResponseEntity.notFound().build());
    }

    // ================= DELETE CROP (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!cropRepository.existsById(id)) return ResponseEntity.notFound().build();
        cropRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ================= SEARCH CROPS (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/search")
    public List<CropDTO> search(@RequestParam String name) {
        return cropRepository.findByNameContaining(name).stream()
                .map(CropMapper::toDTO).toList();
    }

    // ================= GET CROPS BY VARIETY (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/variety/{variety}")
    public List<CropDTO> getByVariety(@PathVariable String variety) {
        return cropRepository.findByVariety(variety).stream()
                .map(CropMapper::toDTO).toList();
    }
}
