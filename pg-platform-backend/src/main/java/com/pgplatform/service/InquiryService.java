package com.pgplatform.service;

import com.pgplatform.dto.InquiryRequest;
import com.pgplatform.entity.Inquiry;
import com.pgplatform.entity.PGListing;
import com.pgplatform.entity.User;
import com.pgplatform.repository.InquiryRepository;
import com.pgplatform.repository.PGListingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InquiryService {

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private PGListingRepository pgListingRepository;

    @Transactional
    public Inquiry createInquiry(InquiryRequest request, User tenant) {
        PGListing pgListing = pgListingRepository.findById(request.getPgId())
                .orElseThrow(() -> new RuntimeException("PG Listing not found"));

        Inquiry inquiry = Inquiry.builder()
                .pgListing(pgListing)
                .tenant(tenant)
                .message(request.getMessage())
                .status("PENDING")
                .build();

        return inquiryRepository.save(inquiry);
    }

    public List<Inquiry> getInquiriesForPg(Long pgId, User owner) {
        PGListing pgListing = pgListingRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG Listing not found"));

        if (!pgListing.getOwner().getId().equals(owner.getId()) && !owner.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized to view inquiries for this listing");
        }

        return inquiryRepository.findByPgListingIdOrderByCreatedAtDesc(pgId);
    }

    public List<Inquiry> getInquiriesForTenant(Long tenantId) {
        return inquiryRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
    }

    public List<Inquiry> getInquiriesForOwner(Long ownerId) {
        return inquiryRepository.findByPgListingOwnerIdOrderByCreatedAtDesc(ownerId);
    }

    @Transactional
    public Inquiry updateInquiryStatus(Long inquiryId, String status, User owner) {
        Inquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new RuntimeException("Inquiry not found"));

        // Verify the user is the owner of the PG listing
        if (!inquiry.getPgListing().getOwner().getId().equals(owner.getId()) && !owner.getRole().equals("ADMIN")) {
            throw new RuntimeException("Unauthorized: Only the PG owner can update this inquiry status");
        }

        String targetStatus = status.toUpperCase();
        if (!targetStatus.equals("PENDING") && !targetStatus.equals("VIEWED") && 
            !targetStatus.equals("ACCEPTED") && !targetStatus.equals("REJECTED")) {
            throw new RuntimeException("Invalid status value. Must be PENDING, VIEWED, ACCEPTED, or REJECTED");
        }

        inquiry.setStatus(targetStatus);
        return inquiryRepository.save(inquiry);
    }
}
