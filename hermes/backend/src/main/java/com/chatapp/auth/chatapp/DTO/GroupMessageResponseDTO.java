package com.chatapp.auth.chatapp.DTO;

import com.chatapp.auth.model.Group;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GroupMessageResponseDTO {
    private Long id;
    private String content;
    private LocalDateTime timestamp;
    private String senderName;
    private Long senderId;
    private Long groupId;
    private Long tempId;
    private String fileName;

    public GroupMessageResponseDTO(Group group) {
        this.id = group.getId();
        this.content = group.getContent();
        this.timestamp = group.getTimestamp();
        this.senderName = group.getSenderName();
        this.senderId = group.getSenderId();
        this.groupId = group.getGroupId() != null ? group.getGroupId().getId() : null;
        this.fileName = extractFileName(group);
    }

    private String extractFileName(Group group) {
        if (!"---FILE---".equals(group.getContent())) return null;
        if (group.getUploadedFile() == null) return null;
        return group.getUploadedFile().getName();
    }
}