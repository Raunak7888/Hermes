package com.chatapp.auth.chatapp.DTO;

import com.chatapp.auth.model.User;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class GroupMemberDTO {
    private Long id;
    private String username;
    private boolean online;

    public GroupMemberDTO(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.online = user.isOnline();
    }
}