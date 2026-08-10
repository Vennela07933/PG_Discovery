package com.pgplatform.controller;

import com.pgplatform.dto.InquiryRequest;
import com.pgplatform.entity.Inquiry;
import com.pgplatform.entity.User;
import com.pgplatform.repository.UserRepository;
import com.pgplatform.security.UserPrincipal;
import com.pgplatform.service.InquiryService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    @Autowired
    private InquiryService inquiryService;

    @Autowired
    private UserRepository userRepository;

    // Create an inquiry (Tenant only)
    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> createInquiry(
            @Valid @RequestBody InquiryRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User tenant = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Tenant not found"));
            Inquiry inquiry = inquiryService.createInquiry(request, tenant);
            return ResponseEntity.ok(inquiry);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Get inquiries for a specific PG (Owner only)
    @GetMapping("/pg/{pgId}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<?> getInquiriesForPg(
            @PathVariable Long pgId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            List<Inquiry> inquiries = inquiryService.getInquiriesForPg(pgId, owner);
            return ResponseEntity.ok(inquiries);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Get all inquiries for current user (Tenant gets sent list, Owner gets received list)
    @GetMapping("/my-inquiries")
    public ResponseEntity<?> getMyInquiries(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            String role = userPrincipal.getAuthorities().stream()
                    .map(auth -> auth.getAuthority())
                    .findFirst()
                    .orElse("");

            if (role.equals("ROLE_TENANT")) {
                List<Inquiry> inquiries = inquiryService.getInquiriesForTenant(userPrincipal.getId());
                return ResponseEntity.ok(inquiries);
            } else if (role.equals("ROLE_OWNER") || role.equals("ROLE_ADMIN")) {
                List<Inquiry> inquiries = inquiryService.getInquiriesForOwner(userPrincipal.getId());
                return ResponseEntity.ok(inquiries);
            } else {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid user role"));
            }
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Update status (Owner only)
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<?> updateInquiryStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            String status = payload.get("status");
            if (status == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "status field is required"));
            }
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Inquiry updatedInquiry = inquiryService.updateInquiryStatus(id, status, owner);
            return ResponseEntity.ok(updatedInquiry);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }
}
