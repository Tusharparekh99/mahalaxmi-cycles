package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.ExpenseCategory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ExpenseCategoryRepository extends MongoRepository<ExpenseCategory, String> {
    Optional<ExpenseCategory> findByNameIgnoreCase(String name);
}
