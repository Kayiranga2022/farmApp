package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.dto.LocationDTO;
import com.Farmmanagement.FarmManagementSystem.dto.LocationRequestDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Location;
import com.Farmmanagement.FarmManagementSystem.mapper.LocationMapper;
import com.Farmmanagement.FarmManagementSystem.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
public class LocationController {

    private final LocationRepository locationRepository;

    // ================= CREATE LOCATION (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public ResponseEntity<LocationDTO> create(@RequestBody LocationRequestDTO request) {

        if (request.getCode() != null && locationRepository.existsByCode(request.getCode())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Location location = Location.builder()
                .name(request.getName())
                .type(request.getType())
                .code(request.getCode())
                .build();

        if (request.getParentId() != null) {
            locationRepository.findById(request.getParentId())
                    .ifPresent(location::setParent);
        }

        Location saved = locationRepository.save(location);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(LocationMapper.toDTO(saved));
    }

    // ================= LIST LOCATIONS (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping
    public Page<LocationDTO> list(Pageable pageable) {
        return locationRepository.findAll(pageable)
                .map(LocationMapper::toDTO);
    }

    // ================= GET SINGLE LOCATION (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/{id}")
    public ResponseEntity<LocationDTO> get(@PathVariable Long id) {
        return locationRepository.findById(id)
                .map(LocationMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= UPDATE LOCATION (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/update/{id}")
    public ResponseEntity<LocationDTO> update(
            @PathVariable Long id,
            @RequestBody LocationRequestDTO request
    ) {
        return locationRepository.findById(id)
                .map(existing -> {

                    existing.setName(request.getName());
                    existing.setType(request.getType());
                    existing.setCode(request.getCode());

                    if (request.getParentId() != null) {
                        locationRepository.findById(request.getParentId())
                                .ifPresent(existing::setParent);
                    } else {
                        existing.setParent(null);
                    }

                    Location saved = locationRepository.save(existing);
                    return ResponseEntity.ok(LocationMapper.toDTO(saved));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= DELETE LOCATION (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!locationRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        locationRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ================= SEARCH BY CODE (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/search/by-code")
    public ResponseEntity<List<LocationDTO>> findByCode(@RequestParam String code) {

        List<LocationDTO> result = locationRepository.findByCode(code)
                .stream()
                .map(LocationMapper::toDTO)
                .collect(Collectors.toList());

        if (result.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(result);
    }

    // ================= SEARCH BY NAME (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/search/by-name")
    public ResponseEntity<List<LocationDTO>> findByName(@RequestParam String name) {

        List<LocationDTO> result = locationRepository.findByNameContaining(name)
                .stream()
                .map(LocationMapper::toDTO)
                .collect(Collectors.toList());

        if (result.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(result);
    }
}
