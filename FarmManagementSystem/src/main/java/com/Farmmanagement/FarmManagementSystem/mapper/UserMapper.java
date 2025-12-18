package com.Farmmanagement.FarmManagementSystem.mapper;

import com.Farmmanagement.FarmManagementSystem.dto.UserDTO;
import com.Farmmanagement.FarmManagementSystem.entity.User;

public class UserMapper {

    public static UserDTO toDTO(User user) {
        if (user == null) return null;

        return UserDTO.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole()) // ✅ ADD THIS
                .locationId(user.getLocation() != null ? user.getLocation().getId() : null)
                .locationName(user.getLocation() != null ? user.getLocation().getName() : null)
                .build();
    }
}

