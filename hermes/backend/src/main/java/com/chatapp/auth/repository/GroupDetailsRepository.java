package com.chatapp.auth.repository;

import com.chatapp.auth.model.GroupDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupDetailsRepository extends JpaRepository<GroupDetails, Long> {
    boolean existsByGroupName(String groupName);
    List<GroupDetails> findByGroupNameContainingIgnoreCase(String query);

    // Fix: fetch all groups a user is a member of
    @Query("SELECT gd FROM GroupDetails gd JOIN gd.members m WHERE m.id = :userId")
    List<GroupDetails> findByMembersId(Long userId);
}