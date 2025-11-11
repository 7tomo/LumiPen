package ru.isu.imagesharing.payload.response;

import java.util.List;

public record JwtResponse(
        String token,
        Integer id,          // ✅ добавили id
        String username,
        String role,
        String avatarImage,
        Integer collectionId,
        List<String> authorities
) {}
