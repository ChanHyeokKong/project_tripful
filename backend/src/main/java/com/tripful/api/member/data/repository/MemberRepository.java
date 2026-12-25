package com.tripful.api.member.data.repository;

import com.tripful.api.member.data.entity.MemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<MemberEntity, Long> {
    Optional<MemberEntity> findByMemberEmail(String email);

    boolean existsByMemberEmail(String email);
}
