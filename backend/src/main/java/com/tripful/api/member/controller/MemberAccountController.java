package com.tripful.api.member.controller;

import static com.tripful.api.common.web.MemberSession.MEMBER_ID;
import static com.tripful.api.common.web.MemberSession.requireMember;

import com.tripful.api.member.data.dto.AccountProfile;
import com.tripful.api.member.data.dto.LoginRequest;
import com.tripful.api.member.data.dto.SignupRequest;
import com.tripful.api.member.service.MemberAccountService;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class MemberAccountController {
    private final MemberAccountService accounts;

    MemberAccountController(MemberAccountService accounts) {
        this.accounts = accounts;
    }

    @PostMapping(path = "/signup", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public void signup(@Valid @RequestBody SignupRequest input) {
        accounts.register(input.getNickname(), input.getEmail(), input.getPassword());
    }

    @PostMapping(path = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void login(@Valid @RequestBody LoginRequest input, HttpServletRequest request) {
        long memberId = accounts.authenticate(input.getEmail(), input.getPassword());
        HttpSession session = request.getSession();
        request.changeSessionId();
        session.setAttribute(MEMBER_ID, memberId);
    }

    @PostMapping(path = "/logout", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    @GetMapping("/session")
    public AccountProfile session(HttpServletRequest request) {
        return accounts.profile(requireMember(request));
    }
}
