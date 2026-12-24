package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.RepairJob;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RepairJobRepository extends MongoRepository<RepairJob, String> {
    List<RepairJob> findAllByOrderByCreatedAtDesc();
    List<RepairJob> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
