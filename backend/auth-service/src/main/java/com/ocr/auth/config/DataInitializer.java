package com.ocr.auth.config;

import com.ocr.auth.entity.Permission;
import com.ocr.auth.entity.Role;
import com.ocr.auth.entity.User;
import com.ocr.auth.repository.PermissionRepository;
import com.ocr.auth.repository.RoleRepository;
import com.ocr.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminPassword;
    private final String userPassword;

    public DataInitializer(UserRepository userRepository,
                           RoleRepository roleRepository,
                           PermissionRepository permissionRepository,
                           PasswordEncoder passwordEncoder,
                           @org.springframework.beans.factory.annotation.Value("${seed.admin-password:password123}") String adminPassword,
                           @org.springframework.beans.factory.annotation.Value("${seed.user-password:password123}") String userPassword) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminPassword = adminPassword;
        this.userPassword = userPassword;
    }

    @Override
    public void run(String... args) {
        // Initialize default permissions
        Permission docRead = getOrCreatePermission("DOC_READ");
        Permission docUpload = getOrCreatePermission("DOC_UPLOAD");
        Permission docDelete = getOrCreatePermission("DOC_DELETE");
        Permission ocrReview = getOrCreatePermission("OCR_REVIEW");
        Permission validationExecute = getOrCreatePermission("VALIDATION_EXECUTE");
        Permission workflowApproveManager = getOrCreatePermission("WORKFLOW_APPROVE_MANAGER");
        Permission workflowApproveFinance = getOrCreatePermission("WORKFLOW_APPROVE_FINANCE");
        Permission erpSync = getOrCreatePermission("ERP_SYNC");
        Permission auditRead = getOrCreatePermission("AUDIT_READ");
        Permission userManage = getOrCreatePermission("USER_MANAGE");
        Permission roleManage = getOrCreatePermission("ROLE_MANAGE");
        Permission settingsManage = getOrCreatePermission("SETTINGS_MANAGE");

        // Initialize default roles with permissions
        Role adminRole = getOrCreateRole("ROLE_ADMIN", Set.of(
                docRead, docUpload, docDelete, ocrReview, validationExecute,
                workflowApproveManager, workflowApproveFinance, erpSync,
                auditRead, userManage, roleManage, settingsManage
        ));
        Role managerRole = getOrCreateRole("ROLE_MANAGER", Set.of(
                docRead, docUpload, ocrReview, validationExecute, workflowApproveManager, auditRead
        ));
        Role financeRole = getOrCreateRole("ROLE_FINANCE", Set.of(
                docRead, validationExecute, workflowApproveFinance, erpSync, auditRead
        ));
        Role auditorRole = getOrCreateRole("ROLE_AUDITOR", Set.of(
                docRead, auditRead
        ));
        Role operatorRole = getOrCreateRole("ROLE_OPERATOR", Set.of(
                docRead, docUpload, ocrReview
        ));
        Role userRole = getOrCreateRole("ROLE_USER", Set.of(
                docRead, docUpload
        ));

        // Seed default corporate users if none exist
        seedUserIfNotExists("alex.wright", "alex.wright@enterprise.com", adminPassword, "Admin User", Set.of(adminRole));
        seedUserIfNotExists("john.manager", "john.manager@enterprise.com", userPassword, "Manager Approval", Set.of(managerRole));
        seedUserIfNotExists("jane.finance", "jane.finance@enterprise.com", userPassword, "Finance Approval", Set.of(financeRole));
        seedUserIfNotExists("m.auditor", "m.auditor@enterprise.com", userPassword, "Compliance Auditor", Set.of(auditorRole));
        seedUserIfNotExists("s.vendor", "s.vendor@abcpvtltd.com", userPassword, "Vendor User", Set.of(userRole, operatorRole));

        log.info("Default roles and users pre-seeded successfully.");
    }

    private Permission getOrCreatePermission(String permissionName) {
        return permissionRepository.findByName(permissionName)
                .orElseGet(() -> permissionRepository.save(new Permission(permissionName)));
    }

    private Role getOrCreateRole(String roleName, Set<Permission> permissions) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));
        if (role.getPermissions() == null || role.getPermissions().isEmpty()) {
            role.setPermissions(permissions);
            role = roleRepository.save(role);
        }
        return role;
    }

    private void seedUserIfNotExists(String username, String email, String rawPassword, String designation, Set<Role> roles) {
        userRepository.findByEmail(email).ifPresentOrElse(
                existing -> {
                    if (!passwordEncoder.matches(rawPassword, existing.getPasswordHash())) {
                        existing.setPasswordHash(passwordEncoder.encode(rawPassword));
                        userRepository.save(existing);
                        log.info("Synchronized password hash for pre-seeded user: {}", email);
                    }
                },
                () -> {
                    User user = new User(username, email, passwordEncoder.encode(rawPassword), designation);
                    user.setRoles(roles);
                    userRepository.save(user);
                    log.info("Pre-seeded user: {} ({}) with password '{}'", username, email, rawPassword);
                }
        );
    }
}
