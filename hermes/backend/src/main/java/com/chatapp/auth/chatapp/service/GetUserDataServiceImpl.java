package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.chatapp.DTO.UserDataDto;
import com.chatapp.auth.model.GroupDetails;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.GroupDetailsRepository;
import com.chatapp.auth.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class GetUserDataServiceImpl implements GetUserDataService {

    private final UserRepository userRepository;
    private final GroupDetailsRepository groupDetailsRepository;

    public GetUserDataServiceImpl(UserRepository userRepository, GroupDetailsRepository groupDetailsRepository) {
        this.userRepository = userRepository;
        this.groupDetailsRepository = groupDetailsRepository;
    }

    @Override
    public UserDataDto getUserData(Long userId) {
        return userRepository.findById(userId)
                .map(u -> new UserDataDto(u.getId(), u.getUsername(), false))
                .orElse(null);
    }

    @Override
    public List<Object> searchUsersAndGroups(String query) {
        List<Object> results = new ArrayList<>();

        userRepository.findByUsernameContainingIgnoreCase(query).stream()
                .map(u -> new UserDataDto(u.getId(), u.getUsername(), false))
                .forEach(results::add);

        groupDetailsRepository.findByGroupNameContainingIgnoreCase(query).stream()
                .map(g -> new UserDataDto(g.getId(), g.getGroupName(), true))
                .forEach(results::add);

        return results;
    }
}