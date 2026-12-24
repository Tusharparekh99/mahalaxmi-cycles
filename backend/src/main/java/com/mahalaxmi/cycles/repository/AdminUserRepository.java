package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.AdminUser;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.Optional;

public interface AdminUserRepository extends MongoRepository<AdminUser, String> {
    @Query("{ 'usernames': { $regex: ?0, $options: 'i' } }")
    Optional<AdminUser> findByUsernameIgnoreCase(String exactUsernameRegex);
}
