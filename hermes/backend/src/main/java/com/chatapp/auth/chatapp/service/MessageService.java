package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.chatapp.DTO.MessageDTO;
import com.chatapp.auth.model.*;
import com.chatapp.auth.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MessageService {

    private static final Logger logger = LoggerFactory.getLogger(MessageService.class);

    // AES-GCM encrypted content can be up to ~35% larger than plaintext.
    // Allow up to 8192 chars to store encrypted form of 4096-char plaintext messages.
    private static final int MAX_CONTENT_LENGTH = 8192;

    private final MessageRepository messageRepository;
    private final GroupRepository groupRepository;
    private final FilesRepository filesRepository;
    private final GroupDetailsRepository groupDetailsRepository;

    public MessageService(
            MessageRepository messageRepository,
            GroupRepository groupRepository,
            FilesRepository filesRepository,
            GroupDetailsRepository groupDetailsRepository
    ) {
        this.messageRepository = messageRepository;
        this.groupRepository = groupRepository;
        this.filesRepository = filesRepository;
        this.groupDetailsRepository = groupDetailsRepository;
    }

    @Transactional
    public Message savePrivateMessage(MessageDTO messageDTO) {
        if (messageDTO == null
                || messageDTO.getContent() == null
                || messageDTO.getContent().isBlank()
                || messageDTO.getSenderId() == null
                || messageDTO.getReceiverId() == null) {
            throw new IllegalArgumentException("Invalid message data.");
        }

        String content = messageDTO.getContent();
        if (content.length() > MAX_CONTENT_LENGTH) {
            throw new IllegalArgumentException("Message too long.");
        }

        Message message = new Message(content, messageDTO.getSenderId(), messageDTO.getReceiverId());
        return messageRepository.save(message);
    }

    @Transactional
    public Message imageDetail(Long senderId, Long receiverId, UploadedFile file) {
        Message message = new Message("---FILE---", senderId, receiverId);
        message.setUploadedFile(file);
        return messageRepository.save(message);
    }

    @Transactional
    public Group groupImageDetail(Long senderId, Long groupId, UploadedFile file) {
        GroupDetails groupDetails = groupDetailsRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Group not found: " + groupId));
        Group message = new Group();
        message.setContent("---FILE---");
        message.setSenderId(senderId);
        message.setTimestamp(LocalDateTime.now());
        message.setGroupId(groupDetails);
        message.setUploadedFile(file);
        return groupRepository.save(message);
    }

    public List<Message> getMessagesBetweenUsers(Long senderId, Long receiverId,
                                                 LocalDateTime start, LocalDateTime end) {
        return messageRepository.findMessagesBetweenUsers(senderId, receiverId, start, end);
    }

    public List<Group> getGroupsMessages(Long groupId, LocalDateTime start, LocalDateTime end) {
        return groupRepository.findByGroupIdIdAndTimestampBetween(groupId, start, end);
    }
}