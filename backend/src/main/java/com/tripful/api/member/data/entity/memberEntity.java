package com.tripful.api.member;

import java.time.LocalDateTime;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.PrePersist;
import javax.persistence.Table;

@Entity
@Table(name="member")
public class memberEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long member_id;
}