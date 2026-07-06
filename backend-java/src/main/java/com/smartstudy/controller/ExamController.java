package com.smartstudy.controller;

import com.smartstudy.model.Exam;
import com.smartstudy.repo.ExamRepository;
import com.smartstudy.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
public class ExamController {
    private final ExamRepository repo;
    private final JwtUtil jwtUtil;

    public ExamController(ExamRepository repo, JwtUtil jwtUtil) {
        this.repo = repo;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<Exam>> list(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtil.extractUserId(auth);
        return ResponseEntity.ok(repo.findByUserIdOrderByIdDesc(userId));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader("Authorization") String auth, @RequestBody Exam body) {
        Long userId = jwtUtil.extractUserId(auth);
        body.setUserId(userId);
        Exam e = repo.save(body);
        return ResponseEntity.status(201).body(java.util.Map.of("exam", e));
    }
}
