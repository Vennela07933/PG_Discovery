package com.pgplatform.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pg_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "owner", "photos"})
    private PGListing pgListing;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id", nullable = false)
    @JsonIgnoreProperties({"passwordHash", "hibernateLazyInitializer", "handler"})
    private User tenant;

    @Min(1) @Max(5)
    @Column(name = "rating_food", nullable = false)
    private Integer ratingFood;

    @Min(1) @Max(5)
    @Column(name = "rating_cleanliness", nullable = false)
    private Integer ratingCleanliness;

    @Min(1) @Max(5)
    @Column(name = "rating_wifi", nullable = false)
    private Integer ratingWifi;

    @Min(1) @Max(5)
    @Column(name = "rating_staff", nullable = false)
    private Integer ratingStaff;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(name = "owner_reply", columnDefinition = "TEXT")
    private String ownerReply;

    @Column(name = "is_anonymous")
    private boolean isAnonymous = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
