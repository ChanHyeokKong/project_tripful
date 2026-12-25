package com.tripful.api.member.data.entity;

import com.tripful.api.common.entity.BaseEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.UniqueConstraint;

@Entity
@Table(name = "member", uniqueConstraints = @UniqueConstraint(
        name = "uk_member_email", columnNames = "member_email"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberEntity extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "member_id")
    private Long memberId;

    @Column(name = "member_name")
    private String memberName;

    @Column(name = "member_email", nullable = false)
    private String memberEmail;

    @Column(name = "member_pw")
    private String memberPw;

    @Column(name = "member_salt")
    private String memberSalt;

    public MemberEntity(String memberName, String memberEmail, String memberPw, String memberSalt) {
        this.memberName = memberName;
        this.memberEmail = memberEmail;
        this.memberPw = memberPw;
        this.memberSalt = memberSalt;
    }
}
