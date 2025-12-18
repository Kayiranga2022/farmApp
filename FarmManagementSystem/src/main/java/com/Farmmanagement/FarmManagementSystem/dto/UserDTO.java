package com.Farmmanagement.FarmManagementSystem.dto;

import com.Farmmanagement.FarmManagementSystem.entity.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;

    private Role role; // ✅ ADD THIS

    private Long locationId;
    private String locationName;
}
