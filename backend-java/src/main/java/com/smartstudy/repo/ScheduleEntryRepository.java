package com.smartstudy.repo;

import com.smartstudy.model.ScheduleEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ScheduleEntryRepository extends JpaRepository<ScheduleEntry, Long> {
    List<ScheduleEntry> findByUserIdOrderByIdDesc(Long userId);
    void deleteByUserId(Long userId);
}
