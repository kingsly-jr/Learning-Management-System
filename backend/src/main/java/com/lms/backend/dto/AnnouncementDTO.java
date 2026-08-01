package com.lms.backend.dto;

import com.lms.backend.entity.Announcement;
import java.time.LocalDateTime;

public class AnnouncementDTO {
    private Long id;
    private String title;
    private String content;
    private String targetAudience;
    private String senderUsername;
    private LocalDateTime createdAt;

    public AnnouncementDTO() {}

    public AnnouncementDTO(Announcement a) {
        this.id = a.getId();
        this.title = a.getTitle();
        this.content = a.getContent();
        this.targetAudience = a.getTargetAudience();
        this.senderUsername = a.getSenderUsername();
        this.createdAt = a.getCreatedAt();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getTargetAudience() { return targetAudience; }
    public void setTargetAudience(String targetAudience) { this.targetAudience = targetAudience; }

    public String getSenderUsername() { return senderUsername; }
    public void setSenderUsername(String senderUsername) { this.senderUsername = senderUsername; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
