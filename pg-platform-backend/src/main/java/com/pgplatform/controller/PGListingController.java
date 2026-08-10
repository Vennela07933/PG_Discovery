package com.pgplatform.controller;

import com.pgplatform.dto.PGListingRequest;
import com.pgplatform.entity.PGListing;
import com.pgplatform.entity.User;
import com.pgplatform.repository.UserRepository;
import com.pgplatform.security.UserPrincipal;
import com.pgplatform.service.PGListingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/pg/listings")
public class PGListingController {

    @Autowired
    private PGListingService pgListingService;

    @Autowired
    private UserRepository userRepository;

    // Get all listings
    @GetMapping
    public ResponseEntity<List<PGListing>> getAllListings() {
        return ResponseEntity.ok(pgListingService.getAllListings());
    }

    // Get listing details by ID
    @GetMapping("/{id}")
    public ResponseEntity<PGListing> getListingById(@PathVariable Long id) {
        return ResponseEntity.ok(pgListingService.getListingById(id));
    }

    // Nearby Geospatial search
    @GetMapping("/nearby")
    public ResponseEntity<List<PGListing>> getNearbyListings(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "2000") int radius) {
        return ResponseEntity.ok(pgListingService.findNearby(lat, lng, radius));
    }

    // Search and dynamic filters
    @GetMapping("/search")
    public ResponseEntity<List<PGListing>> searchListings(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal minRent,
            @RequestParam(required = false) BigDecimal maxRent,
            @RequestParam(required = false) String foodType,
            @RequestParam(required = false) String genderType,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) Set<String> amenities) {
        return ResponseEntity.ok(pgListingService.searchListings(
                city, minRent, maxRent, foodType, genderType, roomType, amenities));
    }

    // Owner specific listings
    @GetMapping("/my-listings")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<List<PGListing>> getMyListings(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(pgListingService.getListingsByOwner(userPrincipal.getId()));
    }

    // Create a new listing (Owner only)
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> createListing(
            @Valid @RequestBody PGListingRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
            PGListing pgListing = pgListingService.createListing(request, owner);
            return ResponseEntity.ok(pgListing);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Update an existing listing (Owner or Admin)
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<?> updateListing(
            @PathVariable Long id,
            @Valid @RequestBody PGListingRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
            PGListing updatedListing = pgListingService.updateListing(id, request, owner);
            return ResponseEntity.ok(updatedListing);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Update listing vacancy (Owner or Admin)
    @PutMapping("/{id}/vacancy")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<?> updateVacancy(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> payload,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            Integer availableBeds = payload.get("availableBeds");
            if (availableBeds == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "availableBeds field is required"));
            }
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
            PGListing updatedListing = pgListingService.updateVacancy(id, availableBeds, owner);
            return ResponseEntity.ok(updatedListing);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Delete listing (Owner or Admin)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<?> deleteListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
            pgListingService.deleteListing(id, owner);
            return ResponseEntity.ok(Map.of("message", "Listing deleted successfully"));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Verify listing (Admin only)
    @PutMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> verifyListing(@PathVariable Long id) {
        try {
            PGListing verifiedListing = pgListingService.verifyListing(id);
            return ResponseEntity.ok(verifiedListing);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }
}
