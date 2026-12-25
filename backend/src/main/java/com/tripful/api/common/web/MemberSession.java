package com.tripful.api.common.web;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class MemberSession {
    public static final String MEMBER_ID = "memberId";

    private MemberSession() {
    }

    public static long requireMember(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Object memberId = session == null ? null : session.getAttribute(MEMBER_ID);
        if (!(memberId instanceof Long)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        return (Long) memberId;
    }
}
