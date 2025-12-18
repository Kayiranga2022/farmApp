package com.Farmmanagement.FarmManagementSystem.repository;

import com.Farmmanagement.FarmManagementSystem.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Paginated fetch of users (locations will be lazy-loaded, map to DTO to include location info)
    Page<User> findAll(Pageable pageable);
    Optional<User> findByEmail(String email);


    // Fetch users along with location to avoid N+1 problem (useful for small lists, not paginated)
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.location")
    List<User> findAllWithLocation();

    // Get users by location code
    @Query("SELECT u FROM User u WHERE u.location.code = :code")
    List<User> findByLocationCode(@Param("code") String code);

    // Get users by location name (province)
    @Query("SELECT u FROM User u WHERE u.location.name = :name")
    List<User> findByLocationProvinceName(@Param("name") String name);

    // Check if email already exists
    boolean existsByEmail(String email);
}
