package com.pgplatform.service;

import com.pgplatform.dto.ReviewRequest;
import com.pgplatform.entity.PGListing;
import com.pgplatform.entity.Review;
import com.pgplatform.entity.User;
import com.pgplatform.repository.PGListingRepository;
import com.pgplatform.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private PGListingRepository pgListingRepository;

    public List<Review> getReviewsForPg(Long pgId) {
        return reviewRepository.findByPgListingIdOrderByCreatedAtDesc(pgId);
    }

    @Transactional
    public Review submitReview(ReviewRequest request, User tenant) {
        PGListing pgListing = pgListingRepository.findById(request.getPgId())
                .orElseThrow(() -> new RuntimeException("PG Listing not found"));

        Review review = Review.builder()
                .pgListing(pgListing)
                .tenant(tenant)
                .ratingFood(request.getRatingFood())
                .ratingCleanliness(request.getRatingCleanliness())
                .ratingWifi(request.getRatingWifi())
                .ratingStaff(request.getRatingStaff())
                .comment(request.getComment())
                .isAnonymous(request.isAnonymous())
                .build();

        Review savedReview = reviewRepository.save(review);

        // Recalculate average rating for PG Listing
        recalculateListingRating(pgListing.getId());

        return savedReview;
    }

    @Transactional
    public Review replyToReview(Long reviewId, String reply, User owner) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // Verify the user is the owner of the PG listing
        if (!review.getPgListing().getOwner().getId().equals(owner.getId())) {
            throw new RuntimeException("Unauthorized: Only the PG owner can reply to this review");
        }

        review.setOwnerReply(reply);
        return reviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long reviewId, User admin) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // Verify admin permissions
        if (!admin.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized: Only admin can delete reviews");
        }

        Long pgId = review.getPgListing().getId();
        reviewRepository.delete(review);

        // Recalculate rating
        recalculateListingRating(pgId);
    }

    private void recalculateListingRating(Long pgId) {
        PGListing pgListing = pgListingRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG Listing not found"));

        List<Review> reviews = reviewRepository.findByPgListingIdOrderByCreatedAtDesc(pgId);
        
        if (reviews.isEmpty()) {
            pgListing.setAvgRating(0.0);
        } else {
            double sumOfAverages = 0.0;
            for (Review r : reviews) {
                // Calculate this specific review's average rating
                double reviewAvg = (r.getRatingFood() + r.getRatingCleanliness() + r.getRatingWifi() + r.getRatingStaff()) / 4.0;
                sumOfAverages += reviewAvg;
            }
            double finalRating = sumOfAverages / reviews.size();
            
            // Round to 2 decimal places
            finalRating = Math.round(finalRating * 100.0) / 100.0;
            pgListing.setAvgRating(finalRating);
        }
        pgListingRepository.save(pgListing);
    }
}
