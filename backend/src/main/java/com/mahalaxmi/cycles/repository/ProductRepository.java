package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.Product;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends MongoRepository<Product, String> {
    Optional<Product> findByCodeIgnoreCase(String code);
    boolean existsByCategoryId(String categoryId);
    long countByCategoryId(String categoryId);
    long countBySubcategoryId(String subcategoryId);
    List<Product> findByActiveTrueAndArrivedTrueOrderByCreatedAtDesc();
}
