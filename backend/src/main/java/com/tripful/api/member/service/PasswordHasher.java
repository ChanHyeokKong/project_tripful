package com.tripful.api.member.service;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.stereotype.Component;

@Component
class PasswordHasher {
    private static final String PREFIX = "pbkdf2-sha256$600000$";
    private final SecureRandom random = new SecureRandom();

    String newSalt() {
        byte[] salt = new byte[16];
        random.nextBytes(salt);
        return Base64.getEncoder().encodeToString(salt);
    }

    String hash(String password, String salt) {
        return PREFIX + Base64.getEncoder().encodeToString(derive(password, salt));
    }

    boolean matches(String password, String salt, String hash) {
        if (salt == null || hash == null || !hash.startsWith(PREFIX)) {
            return false;
        }
        try {
            byte[] expected = Base64.getDecoder().decode(hash.substring(PREFIX.length()));
            return MessageDigest.isEqual(derive(password, salt), expected);
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private byte[] derive(String password, String salt) {
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(),
                Base64.getDecoder().decode(salt), 600000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Password hashing failed", ex);
        } finally {
            spec.clearPassword();
        }
    }
}
