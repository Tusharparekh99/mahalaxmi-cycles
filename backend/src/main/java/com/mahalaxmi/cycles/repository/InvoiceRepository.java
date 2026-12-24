package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.Invoice;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface InvoiceRepository extends MongoRepository<Invoice, String> {
    List<Invoice> findAllByOrderByCreatedAtDesc();
    List<Invoice> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
