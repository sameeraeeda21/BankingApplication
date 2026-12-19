package com.banking.auth.service;

import com.banking.auth.entity.RefreshToken;
import com.banking.auth.repository.RefreshTokenRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    public RefreshToken createRefreshToken(
            String username) {

        refreshTokenRepository.deleteByUsername(username);

        RefreshToken refreshToken =
                new RefreshToken();

        refreshToken.setUsername(username);
        refreshToken.setToken(
                UUID.randomUUID().toString()
        );

        refreshToken.setExpiryDate(
                Instant.now().plusSeconds(604800)
        );

        return refreshTokenRepository.save(
                refreshToken
        );
    }

    public RefreshToken verifyToken(
            String token) {

        RefreshToken refreshToken =
                refreshTokenRepository
                        .findByToken(token)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Token not found"));

        if (refreshToken.getExpiryDate()
                .compareTo(Instant.now()) < 0) {

            throw new RuntimeException(
                    "Refresh token expired");
        }

        return refreshToken;
    }
}