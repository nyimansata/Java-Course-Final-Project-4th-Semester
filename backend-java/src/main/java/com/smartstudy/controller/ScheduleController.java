package com.smartstudy.controller;

import com.smartstudy.model.Assignment;
import com.smartstudy.model.Exam;
import com.smartstudy.model.ScheduleEntry;
import com.smartstudy.model.Subject;
import com.smartstudy.repo.AssignmentRepository;
import com.smartstudy.repo.ExamRepository;
import com.smartstudy.repo.ScheduleEntryRepository;
import com.smartstudy.repo.SubjectRepository;
import com.smartstudy.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class ScheduleController {
    private final SubjectRepository subjectRepository;
    private final AssignmentRepository assignmentRepository;
    private final ExamRepository examRepository;
    private final ScheduleEntryRepository scheduleEntryRepository;
    private final JwtUtil jwtUtil;

    public ScheduleController(SubjectRepository subjectRepository,
                              AssignmentRepository assignmentRepository,
                              ExamRepository examRepository,
                              ScheduleEntryRepository scheduleEntryRepository,
                              JwtUtil jwtUtil) {
        this.subjectRepository = subjectRepository;
        this.assignmentRepository = assignmentRepository;
        this.examRepository = examRepository;
        this.scheduleEntryRepository = scheduleEntryRepository;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/api/schedules")
    public ResponseEntity<Map<String, Object>> list(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtil.extractUserId(auth);
        List<ScheduleEntry> schedules = scheduleEntryRepository.findByUserIdOrderByIdDesc(userId);
        Map<String, Object> body = new HashMap<>();
        body.put("schedules", schedules);
        return ResponseEntity.ok(body);
    }

    @PostMapping("/api/schedule")
    public ResponseEntity<?> generate(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtil.extractUserId(auth);
        List<Subject> subjects = subjectRepository.findByUserIdOrderByIdDesc(userId);
        List<Assignment> assignments = assignmentRepository.findByUserIdOrderByIdDesc(userId);
        List<Exam> exams = examRepository.findByUserIdOrderByIdDesc(userId);

        try {
            scheduleEntryRepository.deleteByUserId(userId);
            List<ScheduleEntry> scheduleEntries = new ArrayList<>();
            LocalDate today = LocalDate.now();

            for (Assignment assignment : assignments) {
                LocalDate dueDate = assignment.getDueDate() != null ? assignment.getDueDate() : today;
                ScheduleEntry entry = buildScheduleEntry(
                        userId,
                        assignment.getTitle(),
                        "Assignment",
                        dueDate.toString(),
                        assignment.getEstimatedHours() != null ? assignment.getEstimatedHours() : 3,
                        calculatePriorityScore(today, dueDate, assignment.getDifficulty())
                );
                scheduleEntries.add(entry);
            }

            for (Exam exam : exams) {
                LocalDate examDate = exam.getExamDate() != null ? exam.getExamDate() : today;
                ScheduleEntry entry = buildScheduleEntry(
                        userId,
                        exam.getTitle(),
                        "Exam",
                        examDate.toString(),
                        2,
                        calculatePriorityScore(today, examDate, 5)
                );
                scheduleEntries.add(entry);
            }

            for (Subject subject : subjects) {
                ScheduleEntry entry = buildScheduleEntry(
                        userId,
                        String.format("Study %s", subject.getName()),
                        "Subject",
                        today.plusDays(1).toString(),
                        subject.getWeeklyHours() != null ? subject.getWeeklyHours() : 6,
                        1.0 + (subject.getDifficulty() != null ? subject.getDifficulty() / 3.0 : 1.0)
                );
                scheduleEntries.add(entry);
            }

            scheduleEntries.sort(Comparator.comparingDouble(ScheduleEntry::getPriorityScore).reversed());
            List<ScheduleEntry> saved = scheduleEntryRepository.saveAll(scheduleEntries);
            return ResponseEntity.ok(Map.of("schedule", saved));
        } catch (Exception ex) {
            return ResponseEntity.status(500).body(Map.of("error", ex.getMessage()));
        }
    }

    private ScheduleEntry buildScheduleEntry(Long userId,
                                             String title,
                                             String type,
                                             String suggestedDay,
                                             Integer recommendedHours,
                                             Double priorityScore) {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setUserId(userId);
        entry.setTitle(title);
        entry.setType(type);
        entry.setSuggestedDay(suggestedDay);
        entry.setRecommendedHours(recommendedHours);
        entry.setPriorityScore(priorityScore);
        return entry;
    }

    private double calculatePriorityScore(LocalDate today, LocalDate dueDate, Integer difficulty) {
        long daysUntil = Math.max(0, ChronoUnit.DAYS.between(today, dueDate));
        double urgency = daysUntil == 0 ? 10.0 : 10.0 / Math.max(1, daysUntil);
        double difficultyScore = difficulty != null ? difficulty / 3.0 : 1.0;
        return Math.min(10.0, urgency + difficultyScore);
    }
}
