package com.chatapp.auth.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(
        name = "messages",
        indexes = {
                @Index(name = "idx_msg_sender_receiver_ts", columnList = "sender_id, receiver_id, timestamp"),
                @Index(name = "idx_msg_receiver_ts", columnList = "receiver_id, timestamp")
        }
)
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 8192 chars to accommodate AES-GCM+base64 encrypted content.
    // Plaintext limit is 4096 chars; encrypted overhead adds ~35% = ~5500 chars max.
    // 8192 provides a safe margin for all message lengths.
    @Column(nullable = false, length = 8192)
    private String content;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "sender_id", nullable = false)
    private Long senderId;

    @Column(name = "receiver_id")
    private Long receiverId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_id")
    private UploadedFile uploadedFile;

    public Message() {
        this.timestamp = LocalDateTime.now();
    }

    public Message(String content, Long senderId, Long receiverId) {
        this.content = content;
        this.senderId = senderId;
        this.receiverId = receiverId;
        this.timestamp = LocalDateTime.now();
    }
}