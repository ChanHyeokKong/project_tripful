package com.tripful.api.member.service;

import com.tripful.api.member.data.dto.AccountProfile;
import com.tripful.api.member.data.entity.MemberEntity;
import com.tripful.api.member.data.repository.MemberRepository;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MemberAccountService {
    private final MemberRepository members;
    private final PasswordHasher passwords;
    private final String dummySalt;
    private final String dummyHash;

    MemberAccountService(MemberRepository members, PasswordHasher passwords) {
        this.members = members;
        this.passwords = passwords;
        this.dummySalt = passwords.newSalt();
        this.dummyHash = passwords.hash(passwords.newSalt(), dummySalt);
    }

    public void register(String nickname, String email, String password) {
        String normalizedEmail = normalize(email);
        if (members.existsByMemberEmail(normalizedEmail)) {
            throw duplicateEmail();
        }
        String salt = passwords.newSalt();
        try {
            members.saveAndFlush(new MemberEntity(nickname.trim(), normalizedEmail,
                    passwords.hash(password, salt), salt));
        } catch (DataIntegrityViolationException ex) {
            if (members.existsByMemberEmail(normalizedEmail)) {
                throw duplicateEmail();
            }
            throw ex;
        }
    }

    public long authenticate(String email, String password) {
        MemberEntity member = members.findByMemberEmail(normalize(email)).orElse(null);
        if (member == null) {
            passwords.matches(password, dummySalt, dummyHash);
        } else if (passwords.matches(password, member.getMemberSalt(), member.getMemberPw())) {
            return member.getMemberId();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    public AccountProfile profile(long memberId) {
        return members.findById(memberId)
                .map(member -> new AccountProfile(member.getMemberName()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private ResponseStatusException duplicateEmail() {
        return new ResponseStatusException(HttpStatus.CONFLICT);
    }
}
