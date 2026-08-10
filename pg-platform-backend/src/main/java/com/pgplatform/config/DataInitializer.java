package com.pgplatform.config;

import com.pgplatform.entity.*;
import com.pgplatform.repository.*;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PGListingRepository pgListingRepository;

    @Autowired
    private PGPhotoRepository pgPhotoRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Only run if database is empty
        if (userRepository.count() > 0) {
            return;
        }

        System.out.println("Seeding database with high-quality mock data...");

        // 1. Create Users
        User tenant1 = User.builder()
                .email("student@test.com")
                .passwordHash(passwordEncoder.encode("password"))
                .fullName("Rahul Sharma")
                .phone("9876543210")
                .role("TENANT")
                .collegeName("PES University")
                .profilePicUrl("https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul")
                .isVerified(true)
                .build();

        User tenant2 = User.builder()
                .email("student2@test.com")
                .passwordHash(passwordEncoder.encode("password"))
                .fullName("Priya Patel")
                .phone("9876543211")
                .role("TENANT")
                .collegeName("Christ University")
                .profilePicUrl("https://api.dicebear.com/7.x/adventurer/svg?seed=Priya")
                .isVerified(true)
                .build();

        User owner = User.builder()
                .email("owner@test.com")
                .passwordHash(passwordEncoder.encode("password"))
                .fullName("Vikram Reddy")
                .phone("9988776655")
                .role("OWNER")
                .profilePicUrl("https://api.dicebear.com/7.x/adventurer/svg?seed=Vikram")
                .isVerified(true)
                .build();

        User admin = User.builder()
                .email("admin@test.com")
                .passwordHash(passwordEncoder.encode("password"))
                .fullName("Super Admin")
                .phone("9000000000")
                .role("ADMIN")
                .profilePicUrl("https://api.dicebear.com/7.x/adventurer/svg?seed=Admin")
                .isVerified(true)
                .build();

        userRepository.saveAll(Arrays.asList(tenant1, tenant2, owner, admin));

        // Geometry Factory for JTS Points
        GeometryFactory gf = new GeometryFactory(new PrecisionModel(), 4326);

        // 2. Create PG Listings (around Bangalore tech hubs - Koramangala, HSR Layout, Indiranagar)
        
        // PG 1: Koramangala (Girls PG)
        PGListing pg1 = PGListing.builder()
                .owner(owner)
                .name("Stanza Living Tokyo House")
                .address("Plot 120, 5th Block, near Jyoti Nivas College, Koramangala")
                .city("Bangalore")
                .latitude(12.9348)
                .longitude(77.6189)
                .location(gf.createPoint(new Coordinate(77.6189, 12.9348)))
                .description("Premium girls hostel with triple-sharing and double-sharing rooms. Offers dynamic food menu, hi-speed Wi-Fi, bio-metric security, daily cleaning, and laundry services. Walking distance from JNC and Koramangala Socials.")
                .totalBeds(40)
                .availableBeds(12)
                .rentMin(new BigDecimal("9500"))
                .rentMax(new BigDecimal("14500"))
                .foodType("BOTH")
                .genderType("GIRLS")
                .roomType("DOUBLE")
                .amenities(new HashSet<>(Arrays.asList("WiFi", "AC", "Power Backup", "Food", "Laundry", "24x7 Water", "Security")))
                .isVerified(true)
                .build();

        // PG 2: HSR Layout (Boys PG)
        PGListing pg2 = PGListing.builder()
                .owner(owner)
                .name("Zolo Stay Premium")
                .address("27th Main Rd, Sector 1, HSR Layout, near NIFT")
                .city("Bangalore")
                .latitude(12.9100)
                .longitude(77.6450)
                .location(gf.createPoint(new Coordinate(77.6450, 12.9100)))
                .description("Modern PG for guys. Includes gym access, pool table, rooftop cafeteria, weekly DJ nights, and high-speed Wi-Fi. Fully managed and cleaned daily. High security with CCTV cameras.")
                .totalBeds(60)
                .availableBeds(4)
                .rentMin(new BigDecimal("8000"))
                .rentMax(new BigDecimal("12000"))
                .foodType("VEG")
                .genderType("BOYS")
                .roomType("SINGLE")
                .amenities(new HashSet<>(Arrays.asList("WiFi", "AC", "Parking", "Gym", "Food", "Power Backup", "24x7 Water")))
                .isVerified(true)
                .build();

        // PG 3: Indiranagar (Co-ed PG)
        PGListing pg3 = PGListing.builder()
                .owner(owner)
                .name("Colive Sunrise PG")
                .address("100 Feet Rd, Hal 2nd Stage, Indiranagar, near Metro Station")
                .city("Bangalore")
                .latitude(12.9718)
                .longitude(77.6412)
                .location(gf.createPoint(new Coordinate(77.6412, 12.9718)))
                .description("Co-living space designed for young professionals and scholars. Co-ed setup with separate wings for privacy. Features common gaming zone, shared kitchen workspace, high-speed optic fiber Wi-Fi, and power backup.")
                .totalBeds(50)
                .availableBeds(18)
                .rentMin(new BigDecimal("11000"))
                .rentMax(new BigDecimal("18000"))
                .foodType("BOTH")
                .genderType("CO_ED")
                .roomType("SHARING")
                .amenities(new HashSet<>(Arrays.asList("WiFi", "AC", "Gym", "Parking", "Power Backup", "24x7 Water", "Laundry")))
                .isVerified(false)
                .build();

        pgListingRepository.saveAll(Arrays.asList(pg1, pg2, pg3));

        // 3. Add Photos for PGs
        List<PGPhoto> photos = new ArrayList<>();
        // PG 1 Photos
        photos.add(PGPhoto.builder().pgListing(pg1).photoUrl("https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80").isFeatured(true).build());
        photos.add(PGPhoto.builder().pgListing(pg1).photoUrl("https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80").isFeatured(false).build());
        // PG 2 Photos
        photos.add(PGPhoto.builder().pgListing(pg2).photoUrl("https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80").isFeatured(true).build());
        photos.add(PGPhoto.builder().pgListing(pg2).photoUrl("https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80").isFeatured(false).build());
        // PG 3 Photos
        photos.add(PGPhoto.builder().pgListing(pg3).photoUrl("https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80").isFeatured(true).build());
        photos.add(PGPhoto.builder().pgListing(pg3).photoUrl("https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80").isFeatured(false).build());

        pgPhotoRepository.saveAll(photos);

        // 4. Add Reviews
        // Reviews for PG 1
        Review r1 = Review.builder()
                .pgListing(pg1)
                .tenant(tenant1)
                .ratingFood(4)
                .ratingCleanliness(5)
                .ratingWifi(5)
                .ratingStaff(4)
                .comment("Excellent PG for girls. Super clean corridors, and high security. Food menu is changed every week and has great options. Recommended!")
                .ownerReply("Thank you Rahul for the wonderful review! We work hard to maintain cleanliness.")
                .isAnonymous(false)
                .build();

        Review r2 = Review.builder()
                .pgListing(pg1)
                .tenant(tenant2)
                .ratingFood(3)
                .ratingCleanliness(4)
                .ratingWifi(4)
                .ratingStaff(5)
                .comment("Stayed here for 6 months. WiFi is fast and staff behaviour is top-notch. Food is average but manageable. Safe place.")
                .isAnonymous(false)
                .build();

        // Reviews for PG 2
        Review r3 = Review.builder()
                .pgListing(pg2)
                .tenant(tenant1)
                .ratingFood(5)
                .ratingCleanliness(4)
                .ratingWifi(4)
                .ratingStaff(4)
                .comment("Amazing gym and rooftop setups. Great place for guys starting tech jobs in HSR Sector 1.")
                .isAnonymous(false)
                .build();

        reviewRepository.saveAll(Arrays.asList(r1, r2, r3));

        // 5. Calculate and update average ratings
        pg1.setAvgRating(4.38); // ( (4+5+5+4)/4.0 + (3+4+4+5)/4.0 ) / 2 = (4.5 + 4.0) / 2 = 4.25
        pg2.setAvgRating(4.25); // (5+4+4+4)/4.0 = 4.25
        pgListingRepository.saveAll(Arrays.asList(pg1, pg2));

        // 6. Seed Inquiries
        Inquiry inq1 = Inquiry.builder()
                .pgListing(pg1)
                .tenant(tenant1)
                .message("Hi, I want to book a double-sharing room from next Monday. Are there any beds available?")
                .status("ACCEPTED")
                .build();

        Inquiry inq2 = Inquiry.builder()
                .pgListing(pg2)
                .tenant(tenant2)
                .message("Hi, do you allow double sharing or only single sharing rooms? What is the deposit?")
                .status("PENDING")
                .build();

        inquiryRepository.saveAll(Arrays.asList(inq1, inq2));

        System.out.println("Database seeding completed successfully!");
    }
}
