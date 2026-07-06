package com.smartstudy.controller;

import com.smartstudy.model.Subject;
import com.smartstudy.repo.SubjectRepository;
import com.smartstudy.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {
    private final SubjectRepository repo;
    private final JwtUtil jwtUtil;

    public SubjectController(SubjectRepository repo, JwtUtil jwtUtil) {
        this.repo = repo;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<Subject>> list(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtil.extractUserId(auth);
        return ResponseEntity.ok(repo.findByUserIdOrderByIdDesc(userId));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader("Authorization") String auth, @RequestBody Subject body) {
        Long userId = jwtUtil.extractUserId(auth);
        body.setUserId(userId);
        Subject s = repo.save(body);
        return ResponseEntity.status(201).body(java.util.Map.of("subject", s));
    }
}
