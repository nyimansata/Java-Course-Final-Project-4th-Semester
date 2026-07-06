package com.smartstudy.controller;

import com.smartstudy.model.Assignment;
import com.smartstudy.repo.AssignmentRepository;
import com.smartstudy.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {
    private final AssignmentRepository repo;
    private final JwtUtil jwtUtil;

    public AssignmentController(AssignmentRepository repo, JwtUtil jwtUtil) {
        this.repo = repo;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<Assignment>> list(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtil.extractUserId(auth);
        return ResponseEntity.ok(repo.findByUserIdOrderByIdDesc(userId));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader("Authorization") String auth, @RequestBody Assignment body) {
        Long userId = jwtUtil.extractUserId(auth);
        body.setUserId(userId);
        Assignment a = repo.save(body);
        return ResponseEntity.status(201).body(java.util.Map.of("assignment", a));
    }
}
