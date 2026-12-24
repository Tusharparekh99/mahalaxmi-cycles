package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.InventoryTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface InventoryTransactionRepository extends MongoRepository<InventoryTransaction, String> {
    List<InventoryTransaction> findAllByOrderByCreatedAtDesc();
}
