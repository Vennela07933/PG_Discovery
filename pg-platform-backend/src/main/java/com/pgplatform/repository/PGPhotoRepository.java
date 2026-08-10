package com.pgplatform.repository;

import com.pgplatform.entity.PGPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PGPhotoRepository extends JpaRepository<PGPhoto, Long> {
}
