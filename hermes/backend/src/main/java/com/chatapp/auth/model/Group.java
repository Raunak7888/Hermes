package com.chatapp.auth.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "Group_Chats",
        indexes = {
                @Index(name = "idx_grp_chat_group_ts", columnList = "group_id, timestamp"),
                @Index(name = "idx_grp_chat_sender", columnList = "sender_id")
        }
)
public class Group {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 4096)
    private String content;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    private String senderName;

    @Column(name = "sender_id", nullable = false)
    private Long senderId;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    @JsonIgnore
    private GroupDetails groupId;

    @ManyToOne
    @JoinColumn(name = "file_id")
    private UploadedFile uploadedFile;

    public Group(String content, GroupDetails groupId, Long senderId) {
        this.content = content;
        this.groupId = groupId;
        this.senderId = senderId;
        this.timestamp = LocalDateTime.now();
    }
}