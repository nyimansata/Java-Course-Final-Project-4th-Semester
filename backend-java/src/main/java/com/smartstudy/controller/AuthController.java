package com.smartstudy.controller;

import com.smartstudy.dto.AuthRequest;
import com.smartstudy.dto.AuthResponse;
import com.smartstudy.model.User;
import com.smartstudy.repo.UserRepository;
import com.smartstudy.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest req) {
        if (req.name == null || req.email == null || req.password == null)
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Please provide name, email, and password."));

        if (userRepository.findByEmail(req.email).isPresent())
            return ResponseEntity.status(409).body(java.util.Map.of("error", "Email already exists."));

        User u = new User();
        u.setName(req.name);
        u.setEmail(req.email);
        u.setPassword(encoder.encode(req.password));
        userRepository.save(u);
        String token = jwtUtil.generateToken(u.getId(), u.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, u.getId(), u.getName(), u.getEmail()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest req) {
        Optional<User> userOpt = userRepository.findByEmail(req.email);
        if (userOpt.isEmpty()) return ResponseEntity.status(404).body(java.util.Map.of("error", "User not found."));
        User u = userOpt.get();
        if (!encoder.matches(req.password, u.getPassword())) return ResponseEntity.status(401).body(java.util.Map.of("error", "Invalid credentials."));
        String token = jwtUtil.generateToken(u.getId(), u.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, u.getId(), u.getName(), u.getEmail()));
    }
}
