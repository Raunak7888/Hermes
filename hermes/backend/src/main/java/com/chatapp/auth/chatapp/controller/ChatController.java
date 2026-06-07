package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.ClientFileDTO;
import com.chatapp.auth.chatapp.DTO.FileAcknowledgmentDTO;
import com.chatapp.auth.chatapp.DTO.MessageAcknowledgmentDTO;
import com.chatapp.auth.chatapp.DTO.MessageDTO;
import com.chatapp.auth.chatapp.components.Base64ToMultipartFileConverter;
import com.chatapp.auth.chatapp.service.FileService;
import com.chatapp.auth.chatapp.service.MessageService;
import com.chatapp.auth.model.Group;
import com.chatapp.auth.model.Message;
import com.chatapp.auth.model.UploadedFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.multipart.MultipartFile;

@Controller
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    private final FileService fileService;
    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;
    private final Base64ToMultipartFileConverter converter;

    public ChatController(
            FileService fileService,
            MessageService messageService,
            SimpMessagingTemplate messagingTemplate,
            Base64ToMultipartFileConverter converter
    ) {
        this.fileService = fileService;
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
        this.converter = converter;
    }

    @MessageMapping("/send/message")
    public void sendMessage(MessageDTO messageDTO) {
        logger.info("Message from sender {} to receiver {}", messageDTO.getSenderId(), messageDTO.getReceiverId());

        try {
            Message savedMessage = messageService.savePrivateMessage(messageDTO);
            String receiverDest = "/topic/user/" + messageDTO.getReceiverId() + "/queue/private";
            messagingTemplate.convertAndSend(receiverDest, convertToDTO(savedMessage, messageDTO.getTempId(), null));

            String senderAckDest = "/topic/user/" + messageDTO.getSenderId() + "/queue/ack";
            messagingTemplate.convertAndSend(senderAckDest, new MessageAcknowledgmentDTO(messageDTO.getTempId(), "sent"));

        } catch (Exception e) {
            logger.error("Error saving message from sender {}: {}", messageDTO.getSenderId(), e.getClass().getSimpleName());
            String senderAckDest = "/topic/user/" + messageDTO.getSenderId() + "/queue/ack";
            messagingTemplate.convertAndSend(senderAckDest, new MessageAcknowledgmentDTO(messageDTO.getTempId(), "failed"));
        }
    }

    @MessageMapping("/send/image")
    public void sendImage(ClientFileDTO fileDTO) {
        if (fileDTO.getFile() == null || fileDTO.getUserId() == null || fileDTO.getReceiverId() == null) {
            logger.error("Invalid image upload: missing required fields");
            return;
        }

        boolean isGroup = Boolean.parseBoolean(fileDTO.getIsGroup());

        try {
            MultipartFile file = converter.base64toMultipartFile(
                    fileDTO.getFile(), fileDTO.getFileName(), fileDTO.getFileType());

            // Store file ONCE
            UploadedFile savedFile = fileService.storeFile(file);

            if (!isGroup) {
                Message message = messageService.imageDetail(fileDTO.getUserId(), fileDTO.getReceiverId(), savedFile);

                if (!fileDTO.getUserId().equals(fileDTO.getReceiverId())) {
                    String receiverDest = "/topic/user/" + fileDTO.getReceiverId() + "/queue/private";
                    messagingTemplate.convertAndSend(receiverDest, convertToDTO(message, fileDTO.getTempId(), savedFile.getName()));
                }

                String senderAckDest = "/topic/user/" + fileDTO.getUserId() + "/queue/ack";
                messagingTemplate.convertAndSend(senderAckDest, new FileAcknowledgmentDTO(
                        message.getId(), "---FILE---", fileDTO.getUserId(), fileDTO.getReceiverId(),
                        fileDTO.getTempId(), savedFile.getName(), false, "sent"
                ));
            } else {
                // Fix: use the already-stored savedFile, do NOT store again
                Group message = messageService.groupImageDetail(fileDTO.getUserId(), fileDTO.getReceiverId(), savedFile);

                String groupDest = "/topic/group/" + fileDTO.getReceiverId();
                messagingTemplate.convertAndSend(groupDest, convertGroupToDTO(message, fileDTO.getTempId(), savedFile.getName(), fileDTO.getReceiverId()));

                String senderAckDest = "/topic/group/" + fileDTO.getUserId() + "/ack";
                messagingTemplate.convertAndSend(senderAckDest, new FileAcknowledgmentDTO(
                        message.getId(), "---FILE---", fileDTO.getUserId(), fileDTO.getReceiverId(),
                        fileDTO.getTempId(), savedFile.getName(), true, "sent"
                ));
            }

        } catch (IllegalArgumentException e) {
            logger.warn("Image validation failed from sender {}: {}", fileDTO.getUserId(), e.getMessage());
            sendImageError(fileDTO, isGroup);
        } catch (Exception e) {
            logger.error("Error processing image from sender {}: {}", fileDTO.getUserId(), e.getClass().getSimpleName());
            sendImageError(fileDTO, isGroup);
        }
    }

    private void sendImageError(ClientFileDTO fileDTO, boolean isGroup) {
        try {
            if (!isGroup) {
                String dest = "/topic/user/" + fileDTO.getUserId() + "/queue/ack";
                messagingTemplate.convertAndSend(dest, new FileAcknowledgmentDTO(
                        null, "---FILE---", fileDTO.getUserId(), fileDTO.getReceiverId(),
                        fileDTO.getTempId(), null, false, "failed"
                ));
            }
        } catch (Exception ignored) {}
    }

    private MessageDTO convertToDTO(Message message, Long tempId, String filename) {
        MessageDTO dto = new MessageDTO();
        dto.setId(message.getId());
        dto.setContent(message.getContent());
        dto.setTimestamp(message.getTimestamp());
        dto.setSenderId(message.getSenderId());
        dto.setReceiverId(message.getReceiverId());
        dto.setTempId(tempId);
        if ("---FILE---".equals(message.getContent())) {
            dto.setFileName(filename);
        }
        return dto;
    }

    private MessageDTO convertGroupToDTO(Group message, Long tempId, String filename, Long groupId) {
        MessageDTO dto = new MessageDTO();
        dto.setId(message.getId());
        dto.setContent(message.getContent());
        dto.setTimestamp(message.getTimestamp());
        dto.setSenderId(message.getSenderId());
        dto.setReceiverId(groupId);
        dto.setTempId(tempId);
        dto.setFileName(filename);
        return dto;
    }
}