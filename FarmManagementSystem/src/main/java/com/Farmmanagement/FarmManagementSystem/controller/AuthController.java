package com.Farmmanagement.FarmManagementSystem.controller;

import com.Farmmanagement.FarmManagementSystem.entity.Role;
import com.Farmmanagement.FarmManagementSystem.entity.User;
import com.Farmmanagement.FarmManagementSystem.repository.UserRepository;
import com.Farmmanagement.FarmManagementSystem.security.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil; // <-- ADD THIS

    // ---------------- LOGIN ----------------
  @PostMapping("/login")
public ResponseEntity<?> login(@RequestBody Map<String, String> request) {

    String email = request.get("email");
    String password = request.get("password");

    var userOpt = userRepository.findByEmail(email);
    if (userOpt.isEmpty() || !passwordEncoder.matches(password, userOpt.get().getPassword())) {
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    var user = userOpt.get();
    String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

    return ResponseEntity.ok(Map.of(
            "token", token,
            "id", user.getId(),
            "email", user.getEmail(),
            "role", user.getRole().name()
    ));
}


    // ---------------- REGISTER ----------------
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");
        String firstName = request.get("firstName");
        String lastName = request.get("lastName");
        String roleStr = request.get("role"); // "ADMIN" or "FARMER"

        if (email == null || password == null || roleStr == null) {
            return ResponseEntity.badRequest().body("Missing required fields");
        }

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(409).body("Email already registered");
        }

        Role role;
        try {
            role = Role.valueOf(roleStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid role. Must be ADMIN or FARMER");
        }

        User user = User.builder()
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .password(passwordEncoder.encode(password))
                .build();

        User saved = userRepository.save(user);

        return ResponseEntity.status(201).body(Map.of(
                "id", saved.getId(),
                "email", saved.getEmail(),
                "role", saved.getRole().name()
        ));
    }
}
