package com.pgplatform.controller;

import com.pgplatform.dto.ReviewRequest;
import com.pgplatform.entity.Review;
import com.pgplatform.entity.User;
import com.pgplatform.repository.UserRepository;
import com.pgplatform.security.UserPrincipal;
import com.pgplatform.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private UserRepository userRepository;

    // Get reviews for a PG
    @GetMapping("/pg/{pgId}")
    public ResponseEntity<List<Review>> getReviewsForPg(@PathVariable Long pgId) {
        return ResponseEntity.ok(reviewService.getReviewsForPg(pgId));
    }

    // Submit a review (Tenant only)
    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> submitReview(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User tenant = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Tenant not found"));
            Review review = reviewService.submitReview(request, tenant);
            return ResponseEntity.ok(review);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Owner response to review
    @PutMapping("/{id}/reply")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> replyToReview(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            String reply = payload.get("reply");
            if (reply == null || reply.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Reply content is required"));
            }
            User owner = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Owner not found"));
            Review review = reviewService.replyToReview(id, reply, owner);
            return ResponseEntity.ok(review);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }

    // Admin delete review (Admin only)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteReview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            User admin = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("Admin not found"));
            reviewService.deleteReview(id, admin);
            return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        }
    }
}
