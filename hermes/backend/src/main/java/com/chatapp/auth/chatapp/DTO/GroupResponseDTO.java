package com.chatapp.auth.chatapp.DTO;

import com.chatapp.auth.model.GroupDetails;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
@NoArgsConstructor
public class GroupResponseDTO {
    private Long id;
    private String groupName;
    private Long createdBy;
    private LocalDateTime createdAt;
    private List<GroupMemberDTO> members;

    public GroupResponseDTO(GroupDetails gd) {
        this.id = gd.getId();
        this.groupName = gd.getGroupName();
        this.createdBy = gd.getCreatedBy();
        this.createdAt = gd.getCreatedAt();
        this.members = gd.getMembers().stream()
                .map(GroupMemberDTO::new)
                .collect(Collectors.toList());
    }
}