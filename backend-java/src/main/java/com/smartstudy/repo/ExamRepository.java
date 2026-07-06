package com.smartstudy.repo;

import com.smartstudy.model.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByUserIdOrderByIdDesc(Long userId);
}
