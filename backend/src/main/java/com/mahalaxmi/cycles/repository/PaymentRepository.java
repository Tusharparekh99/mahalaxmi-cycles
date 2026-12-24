package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PaymentRepository extends MongoRepository<Payment, String> {
    List<Payment> findAllByOrderByCreatedAtDesc();
    List<Payment> findByTargetTypeAndTargetId(String targetType, String targetId);
    List<Payment> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
