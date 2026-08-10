package com.pgplatform.repository;

import com.pgplatform.entity.Inquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InquiryRepository extends JpaRepository<Inquiry, Long> {
    List<Inquiry> findByPgListingIdOrderByCreatedAtDesc(Long pgId);
    List<Inquiry> findByTenantIdOrderByCreatedAtDesc(Long tenantId);
    List<Inquiry> findByPgListingOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
