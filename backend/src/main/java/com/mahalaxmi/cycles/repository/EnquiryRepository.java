package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.Enquiry;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EnquiryRepository extends MongoRepository<Enquiry, String> {
    List<Enquiry> findAllByOrderByCreatedAtDesc();
}
