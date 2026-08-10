package com.pgplatform.service;

import com.pgplatform.dto.PGListingRequest;
import com.pgplatform.entity.PGListing;
import com.pgplatform.entity.PGPhoto;
import com.pgplatform.entity.User;
import com.pgplatform.entity.VacancyUpdate;
import com.pgplatform.repository.PGListingRepository;
import com.pgplatform.repository.PGPhotoRepository;
import com.pgplatform.repository.VacancyUpdateRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PGListingService {

    @Autowired
    private PGListingRepository pgListingRepository;

    @Autowired
    private PGPhotoRepository pgPhotoRepository;

    @Autowired
    private VacancyUpdateRepository vacancyUpdateRepository;

    public List<PGListing> getAllListings() {
        return pgListingRepository.findAll();
    }

    public PGListing getListingById(Long id) {
        return pgListingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PG Listing not found with id: " + id));
    }

    public List<PGListing> getListingsByOwner(Long ownerId) {
        return pgListingRepository.findByOwnerId(ownerId);
    }

    // Nearby Geospatial search with automatic H2-database Haversine fallback
    public List<PGListing> findNearby(double lat, double lng, int radiusInMeters) {
        try {
            return pgListingRepository.findNearbyPostgis(lat, lng, (double) radiusInMeters);
        } catch (Exception ex) {
            // Log fallback indicator (normally in production we use SLF4J, here we print to standard error/out)
            System.out.println("PostGIS query failed (using H2/in-memory fallback): " + ex.getMessage());
            
            List<PGListing> allListings = pgListingRepository.findAll();
            return allListings.stream()
                    .filter(pg -> calculateHaversineDistance(lat, lng, pg.getLatitude(), pg.getLongitude()) <= radiusInMeters)
                    .collect(Collectors.toList());
        }
    }

    // Search and filter method
    public List<PGListing> searchListings(String city, BigDecimal minRent, BigDecimal maxRent,
                                          String foodType, String genderType, String roomType,
                                          Set<String> amenities) {
        // Query database using basic filters
        List<PGListing> listings = pgListingRepository.searchListings(
                city, minRent, maxRent,
                foodType != null && !foodType.isEmpty() ? foodType : null,
                genderType != null && !genderType.isEmpty() ? genderType : null,
                roomType != null && !roomType.isEmpty() ? roomType : null
        );

        // Filter by amenities in memory to ensure cross-database safety
        if (amenities != null && !amenities.isEmpty()) {
            listings = listings.stream()
                    .filter(pg -> pg.getAmenities() != null && pg.getAmenities().containsAll(amenities))
                    .collect(Collectors.toList());
        }

        return listings;
    }

    @Transactional
    public PGListing createListing(PGListingRequest request, User owner) {
        GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
        
        PGListing pgListing = PGListing.builder()
                .owner(owner)
                .name(request.getName())
                .address(request.getAddress())
                .city(request.getCity())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .location(geometryFactory.createPoint(new Coordinate(request.getLongitude(), request.getLatitude())))
                .description(request.getDescription())
                .totalBeds(request.getTotalBeds())
                .availableBeds(request.getAvailableBeds())
                .rentMin(request.getRentMin())
                .rentMax(request.getRentMax())
                .foodType(request.getFoodType())
                .genderType(request.getGenderType())
                .roomType(request.getRoomType())
                .amenities(request.getAmenities())
                .avgRating(0.0)
                .isVerified(false)
                .photos(new ArrayList<>())
                .build();

        PGListing savedListing = pgListingRepository.save(pgListing);

        // Add photos if provided
        if (request.getPhotoUrls() != null && !request.getPhotoUrls().isEmpty()) {
            boolean isFirst = true;
            for (String url : request.getPhotoUrls()) {
                PGPhoto photo = PGPhoto.builder()
                        .pgListing(savedListing)
                        .photoUrl(url)
                        .isFeatured(isFirst)
                        .build();
                pgPhotoRepository.save(photo);
                savedListing.getPhotos().add(photo);
                isFirst = false;
            }
        }

        // Add initial vacancy log
        VacancyUpdate vacancyUpdate = VacancyUpdate.builder()
                .pgListing(savedListing)
                .availableBeds(savedListing.getAvailableBeds())
                .build();
        vacancyUpdateRepository.save(vacancyUpdate);

        return savedListing;
    }

    @Transactional
    public PGListing updateListing(Long id, PGListingRequest request, User owner) {
        PGListing pgListing = getListingById(id);
        
        // Security check
        if (!pgListing.getOwner().getId().equals(owner.getId()) && !owner.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized to modify this listing");
        }

        GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

        pgListing.setName(request.getName());
        pgListing.setAddress(request.getAddress());
        pgListing.setCity(request.getCity());
        pgListing.setLatitude(request.getLatitude());
        pgListing.setLongitude(request.getLongitude());
        pgListing.setLocation(geometryFactory.createPoint(new Coordinate(request.getLongitude(), request.getLatitude())));
        pgListing.setDescription(request.getDescription());
        pgListing.setTotalBeds(request.getTotalBeds());
        
        // Log vacancy change if available beds count changes
        if (!pgListing.getAvailableBeds().equals(request.getAvailableBeds())) {
            pgListing.setAvailableBeds(request.getAvailableBeds());
            VacancyUpdate vacancyUpdate = VacancyUpdate.builder()
                    .pgListing(pgListing)
                    .availableBeds(request.getAvailableBeds())
                    .build();
            vacancyUpdateRepository.save(vacancyUpdate);
        }

        pgListing.setRentMin(request.getRentMin());
        pgListing.setRentMax(request.getRentMax());
        pgListing.setFoodType(request.getFoodType());
        pgListing.setGenderType(request.getGenderType());
        pgListing.setRoomType(request.getRoomType());
        pgListing.setAmenities(request.getAmenities());

        // Update photo URLs if provided
        if (request.getPhotoUrls() != null) {
            // Remove existing photos and write new ones
            pgListing.getPhotos().clear();
            boolean isFirst = true;
            for (String url : request.getPhotoUrls()) {
                PGPhoto photo = PGPhoto.builder()
                        .pgListing(pgListing)
                        .photoUrl(url)
                        .isFeatured(isFirst)
                        .build();
                pgListing.getPhotos().add(photo);
                isFirst = false;
            }
        }

        return pgListingRepository.save(pgListing);
    }

    @Transactional
    public PGListing updateVacancy(Long id, Integer availableBeds, User owner) {
        PGListing pgListing = getListingById(id);

        if (!pgListing.getOwner().getId().equals(owner.getId()) && !owner.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized to update vacancies for this listing");
        }

        if (availableBeds < 0 || availableBeds > pgListing.getTotalBeds()) {
            throw new RuntimeException("Available beds must be between 0 and total beds (" + pgListing.getTotalBeds() + ")");
        }

        pgListing.setAvailableBeds(availableBeds);

        // Add audit log
        VacancyUpdate vacancyUpdate = VacancyUpdate.builder()
                .pgListing(pgListing)
                .availableBeds(availableBeds)
                .build();
        vacancyUpdateRepository.save(vacancyUpdate);

        return pgListingRepository.save(pgListing);
    }

    @Transactional
    public void deleteListing(Long id, User owner) {
        PGListing pgListing = getListingById(id);
        if (!pgListing.getOwner().getId().equals(owner.getId()) && !owner.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized to delete this listing");
        }
        pgListingRepository.delete(pgListing);
    }

    @Transactional
    public PGListing verifyListing(Long id) {
        PGListing pgListing = getListingById(id);
        pgListing.setVerified(true);
        return pgListingRepository.save(pgListing);
    }

    // Haversine formula helper
    private double calculateHaversineDistance(double lat1, double lon1, Double lat2, Double lon2) {
        if (lat2 == null || lon2 == null) return Double.MAX_VALUE;
        double earthRadius = 6371000; // meters
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadius * c;
    }
}
