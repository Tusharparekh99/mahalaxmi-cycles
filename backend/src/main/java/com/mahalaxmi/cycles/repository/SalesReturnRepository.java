package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.SalesReturn;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SalesReturnRepository extends MongoRepository<SalesReturn, String> {
    List<SalesReturn> findAllByOrderByCreatedAtDesc();
    List<SalesReturn> findByInvoiceIdAndProductId(String invoiceId, String productId);
}
