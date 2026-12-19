package com.banking.auth.service;

import com.banking.auth.entity.Users;
import com.banking.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public Users createUser(
            String username,
            String password,
            String role) {

        if (userRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        Users user = new Users();

        user.setUsername(username);
        user.setPassword(
                passwordEncoder.encode(password)
        );
        user.setRole("ADMIN".equalsIgnoreCase(role) ? "ADMIN" : "USER");

        return userRepository.save(user);
    }
}