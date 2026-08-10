package com.pgplatform.repository;

import com.pgplatform.entity.PGListing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PGListingRepository extends JpaRepository<PGListing, Long> {

    // Geospatial Query using PostGIS ST_DWithin or ST_DistanceSphere (casts geometry to geography for meters)
    @Query(value = "SELECT * FROM pg_listings WHERE ST_DistanceSphere(location, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)) <= :radius", nativeQuery = true)
    List<PGListing> findNearbyPostgis(@Param("lat") double lat, @Param("lng") double lng, @Param("radius") double radius);

    // List of PGs owned by a specific owner
    List<PGListing> findByOwnerId(Long ownerId);

    // Search query with filters
    @Query("SELECT p FROM PGListing p WHERE " +
           "(:city IS NULL OR LOWER(p.city) = LOWER(:city)) AND " +
           "(:minRent IS NULL OR p.rentMin >= :minRent) AND " +
           "(:maxRent IS NULL OR p.rentMin <= :maxRent) AND " +
           "(:foodType IS NULL OR p.foodType = :foodType) AND " +
           "(:genderType IS NULL OR p.genderType = :genderType) AND " +
           "(:roomType IS NULL OR p.roomType = :roomType)")
    List<PGListing> searchListings(
            @Param("city") String city,
            @Param("minRent") BigDecimal minRent,
            @Param("maxRent") BigDecimal maxRent,
            @Param("foodType") String foodType,
            @Param("genderType") String genderType,
            @Param("roomType") String roomType
    );
}
