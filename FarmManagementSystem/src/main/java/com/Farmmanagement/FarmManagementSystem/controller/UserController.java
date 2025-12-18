package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.dto.UserDTO;
import com.Farmmanagement.FarmManagementSystem.entity.Location;
import com.Farmmanagement.FarmManagementSystem.entity.User;
import com.Farmmanagement.FarmManagementSystem.mapper.UserMapper;
import com.Farmmanagement.FarmManagementSystem.repository.LocationRepository;
import com.Farmmanagement.FarmManagementSystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final LocationRepository locationRepository;
    private final PasswordEncoder passwordEncoder;

    // ================= CREATE USER (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<UserDTO> create(@RequestBody User user) {

        if (user.getEmail() != null && userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        if (user.getLocation() != null && user.getLocation().getId() != null) {
            Location loc = locationRepository
                    .findById(user.getLocation().getId())
                    .orElse(null);
            user.setLocation(loc);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User saved = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(UserMapper.toDTO(saved));
    }

    // ================= GET SINGLE USER (ADMIN + FARMER) =================
    @PreAuthorize("hasAnyRole('ADMIN','FARMER')")
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> get(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> {
                    if (user.getLocation() != null) user.getLocation().getName();
                    return ResponseEntity.ok(UserMapper.toDTO(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= UPDATE USER (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> update(@PathVariable Long id, @RequestBody User u) {

        if (u.getEmail() != null
                && userRepository.existsByEmail(u.getEmail())
                && userRepository.findById(id)
                        .map(existing -> !existing.getEmail().equals(u.getEmail()))
                        .orElse(false)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        return userRepository.findById(id)
                .map(existing -> {

                    existing.setFirstName(u.getFirstName());
                    existing.setLastName(u.getLastName());
                    existing.setEmail(u.getEmail());

                    if (u.getPassword() != null && !u.getPassword().isBlank()) {
                        existing.setPassword(passwordEncoder.encode(u.getPassword()));
                    }

                    if (u.getLocation() != null && u.getLocation().getId() != null) {
                        Location loc = locationRepository
                                .findById(u.getLocation().getId())
                                .orElse(null);
                        existing.setLocation(loc);
                    } else {
                        existing.setLocation(null);
                    }

                    User updated = userRepository.save(existing);
                    if (updated.getLocation() != null) updated.getLocation().getName();

                    return ResponseEntity.ok(UserMapper.toDTO(updated));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ================= DELETE USER (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ================= LIST USERS (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public Page<UserDTO> list(Pageable pageable) {
        Page<User> users = userRepository.findAll(pageable);
        users.forEach(u -> {
            if (u.getLocation() != null) u.getLocation().getName();
        });
        return users.map(UserMapper::toDTO);
    }

    // ================= SEARCH BY LOCATION CODE (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/search/by-code")
    public ResponseEntity<?> getUsersByLocationCode(@RequestParam String code) {
        var users = userRepository.findByLocationCode(code);
        if (users.isEmpty()) return ResponseEntity.noContent().build();

        users.forEach(u -> {
            if (u.getLocation() != null) u.getLocation().getName();
        });

        return ResponseEntity.ok(users.stream()
                .map(UserMapper::toDTO)
                .toList());
    }

    // ================= SEARCH BY LOCATION NAME (ADMIN ONLY) =================
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/search/by-name")
    public ResponseEntity<?> getUsersByLocationName(@RequestParam String name) {
        var users = userRepository.findByLocationProvinceName(name);
        if (users.isEmpty()) return ResponseEntity.noContent().build();

        users.forEach(u -> {
            if (u.getLocation() != null) u.getLocation().getName();
        });

        return ResponseEntity.ok(users.stream()
                .map(UserMapper::toDTO)
                .toList());
    }
}
