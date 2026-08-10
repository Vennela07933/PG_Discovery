package com.pgplatform.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "pg_listings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PGListing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @NotBlank
    @Column(nullable = false, length = 200)
    private String name;

    @NotBlank
    @Column(columnDefinition = "TEXT", nullable = false)
    private String address;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String city;

    // PostGIS location field (Point, 4326)
    @JsonIgnore
    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point location;

    // Helper coordinates for REST API and simple serialization
    @Transient
    private Double latitude;

    @Transient
    private Double longitude;

    @Column(columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Column(name = "total_beds", nullable = false)
    private Integer totalBeds;

    @NotNull
    @Column(name = "available_beds", nullable = false)
    private Integer availableBeds;

    @Column(name = "rent_min", precision = 10, scale = 2)
    private BigDecimal rentMin;

    @Column(name = "rent_max", precision = 10, scale = 2)
    private BigDecimal rentMax;

    @Column(name = "food_type", length = 20)
    private String foodType; // VEG, NON_VEG, BOTH

    @Column(name = "gender_type", length = 20)
    private String genderType; // BOYS, GIRLS, CO_ED

    @Column(name = "room_type", length = 50)
    private String roomType; // SINGLE, DOUBLE, SHARING, ALL

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "pg_amenities", joinColumns = @JoinColumn(name = "pg_id"))
    @Column(name = "amenity")
    @Builder.Default
    private Set<String> amenities = new HashSet<>();

    @Column(name = "avg_rating")
    @Builder.Default
    private Double avgRating = 0.0;

    @Column(name = "is_verified")
    private boolean isVerified = false;

    @OneToMany(mappedBy = "pgListing", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<PGPhoto> photos = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Lifecycle Callbacks to sync location geometries with lat/lng
    @PostLoad
    public void onLoad() {
        if (this.location != null) {
            this.latitude = this.location.getY();
            this.longitude = this.location.getX();
        }
    }

    @PrePersist
    @PreUpdate
    public void onSave() {
        if (this.latitude != null && this.longitude != null) {
            GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
            this.location = geometryFactory.createPoint(new Coordinate(this.longitude, this.latitude));
        }
    }
}
