package com.ocr.auth.controller;

import com.ocr.auth.dto.UserDto;
import com.ocr.auth.entity.Permission;
import com.ocr.auth.entity.Role;
import com.ocr.auth.entity.User;
import com.ocr.auth.repository.PermissionRepository;
import com.ocr.auth.repository.RoleRepository;
import com.ocr.auth.repository.UserRepository;
import com.ocr.auth.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rbac")
public class RbacController {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;

    public RbacController(RoleRepository roleRepository,
                          PermissionRepository permissionRepository,
                          UserRepository userRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/my-permissions")
    public ResponseEntity<?> getMyPermissions(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }
        Set<String> roles = principal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .collect(Collectors.toSet());
        Set<String> permissions = principal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> !a.startsWith("ROLE_"))
                .collect(Collectors.toSet());
        return ResponseEntity.ok(Map.of(
                "username", principal.getUsername(),
                "roles", roles,
                "permissions", permissions
        ));
    }

    @GetMapping("/roles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_MANAGE')")
    public ResponseEntity<List<Role>> getAllRoles() {
        return ResponseEntity.ok(roleRepository.findAll());
    }

    @GetMapping("/permissions")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_MANAGE')")
    public ResponseEntity<List<Permission>> getAllPermissions() {
        return ResponseEntity.ok(permissionRepository.findAll());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('USER_MANAGE')")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .map(u -> new UserDto(
                        u.getId(),
                        u.getUsername(),
                        u.getEmail(),
                        u.getDesignation(),
                        u.getStatus(),
                        u.getRoles().stream().map(Role::getName).collect(Collectors.toSet())
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{userId}/roles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('USER_MANAGE')")
    public ResponseEntity<?> updateUserRoles(@PathVariable UUID userId, @RequestBody Set<String> roleNames) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        Set<Role> newRoles = new HashSet<>();
        for (String roleName : roleNames) {
            roleRepository.findByName(roleName).ifPresent(newRoles::add);
        }

        if (newRoles.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "At least one valid role is required"));
        }

        User user = userOpt.get();
        user.setRoles(newRoles);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User roles updated",
                "userId", user.getId(),
                "roles", newRoles.stream().map(Role::getName).collect(Collectors.toSet())
        ));
    }

    @PutMapping("/roles/{roleId}/permissions")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_MANAGE')")
    public ResponseEntity<?> updateRolePermissions(@PathVariable UUID roleId, @RequestBody Set<String> permissionNames) {
        Optional<Role> roleOpt = roleRepository.findById(roleId);
        if (roleOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Role not found"));
        }

        Set<Permission> newPermissions = new HashSet<>();
        for (String permName : permissionNames) {
            permissionRepository.findByName(permName).ifPresent(newPermissions::add);
        }

        Role role = roleOpt.get();
        role.setPermissions(newPermissions);
        roleRepository.save(role);

        return ResponseEntity.ok(Map.of(
                "message", "Role permissions updated",
                "roleId", role.getId(),
                "permissions", newPermissions.stream().map(Permission::getName).collect(Collectors.toSet())
        ));
    }
}
