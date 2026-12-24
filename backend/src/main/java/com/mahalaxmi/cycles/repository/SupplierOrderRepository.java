package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.SupplierOrder;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SupplierOrderRepository extends MongoRepository<SupplierOrder, String> {
    List<SupplierOrder> findAllByOrderByCreatedAtDesc();
}
