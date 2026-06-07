package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.chatapp.DTO.GroupDTO;
import com.chatapp.auth.chatapp.DTO.GroupResponseDTO;
import com.chatapp.auth.model.Group;
import com.chatapp.auth.model.GroupDetails;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.GroupDetailsRepository;
import com.chatapp.auth.repository.GroupRepository;
import com.chatapp.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GroupDetailsService {

    private final GroupRepository groupRepository;
    private final GroupDetailsRepository groupDetailsRepository;
    private final UserRepository userRepository;

    public GroupDetailsService(
            GroupRepository groupRepository,
            GroupDetailsRepository groupDetailsRepository,
            UserRepository userRepository
    ) {
        this.groupRepository = groupRepository;
        this.groupDetailsRepository = groupDetailsRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public GroupResponseDTO createGroup(String groupName, Long createdBy, List<Long> memberIds) {
        if (groupDetailsRepository.existsByGroupName(groupName)) {
            throw new IllegalArgumentException("Group name already taken.");
        }

        userRepository.findById(createdBy)
                .orElseThrow(() -> new IllegalArgumentException("Creator user not found."));

        GroupDetails groupDetails = new GroupDetails(groupName, createdBy);

        List<Long> allMemberIds = new ArrayList<>(memberIds != null ? memberIds : List.of());
        if (!allMemberIds.contains(createdBy)) {
            allMemberIds.add(createdBy);
        }

        List<User> members = userRepository.findAllById(allMemberIds);
        groupDetails.getMembers().addAll(members);

        GroupDetails saved = groupDetailsRepository.save(groupDetails);
        return new GroupResponseDTO(saved);
    }

    @Transactional
    public Group saveMessage(GroupDTO groupDTO, String senderName) {
        if (groupDTO.getContent() == null || groupDTO.getContent().length() > 4096) {
            throw new IllegalArgumentException("Invalid message content.");
        }

        GroupDetails groupDetails = groupDetailsRepository.findById(groupDTO.getGroupId())
                .orElseThrow(() -> new IllegalArgumentException("Group not found: " + groupDTO.getGroupId()));

        // Validate sender is a member
        boolean isMember = groupDetails.getMembers().stream()
                .anyMatch(m -> m.getId().equals(groupDTO.getSenderId()));
        if (!isMember) {
            throw new IllegalArgumentException("User is not a member of this group.");
        }

        Group message = new Group(groupDTO.getContent(), groupDetails, groupDTO.getSenderId());
        message.setSenderName(senderName);
        message.setTimestamp(LocalDateTime.now());
        return groupRepository.save(message);
    }

    // Fetch all groups a user is a member of
    @Transactional(readOnly = true)
    public List<GroupResponseDTO> getGroupsForUser(Long userId) {
        return groupDetailsRepository.findByMembersId(userId)
                .stream()
                .map(GroupResponseDTO::new)
                .collect(Collectors.toList());
    }

    // Fetch single group by ID — validates requester is a member
    @Transactional(readOnly = true)
    public GroupResponseDTO getGroupById(Long groupId, Long requestingUserId) {
        GroupDetails group = groupDetailsRepository.findById(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found: " + groupId));

        boolean isMember = group.getMembers().stream()
                .anyMatch(m -> m.getId().equals(requestingUserId));
        if (!isMember) {
            throw new SecurityException("User " + requestingUserId + " is not a member of group " + groupId);
        }

        return new GroupResponseDTO(group);
    }
}