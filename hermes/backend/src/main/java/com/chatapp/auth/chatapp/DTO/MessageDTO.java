package com.chatapp.auth.chatapp.DTO;

import com.chatapp.auth.model.Message;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.regex.Pattern;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MessageDTO {

    private static final Pattern SAFE_STORED_FILENAME = Pattern.compile("^[a-f0-9]{32}\\.[a-z]{3,4}$");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Content cannot be null")
    private String content;

    private LocalDateTime timestamp;

    @NotNull(message = "Sender ID cannot be null")
    private Long senderId;


    private Long receiverId;  // For one-to-one messages

    @NotNull(message = "temp ID cannot be Null")
    private Long tempId;

    private String fileName;
    private String status = "sent";
    public MessageDTO(Message message) {
        this.id = message.getId();
        this.content = message.getContent();
        this.timestamp = message.getTimestamp();
        this.senderId = message.getSenderId();
        this.receiverId = message.getReceiverId();

        if(message.getUploadedFile() != null && message.getUploadedFile().getFiles_id() != null){
            String storedFileName = message.getUploadedFile().getName();
            if (storedFileName != null && SAFE_STORED_FILENAME.matcher(storedFileName).matches()) {
                this.fileName = storedFileName;
            }
        }
    }

}
