package com.pgplatform.repository;

import com.pgplatform.entity.VacancyUpdate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VacancyUpdateRepository extends JpaRepository<VacancyUpdate, Long> {
    List<VacancyUpdate> findByPgListingIdOrderByUpdatedAtAsc(Long pgId);
}
