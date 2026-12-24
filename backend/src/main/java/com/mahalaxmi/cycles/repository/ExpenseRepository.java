package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.Expense;
import com.mahalaxmi.cycles.entity.ExpenseCategory;
import com.mahalaxmi.cycles.entity.InventoryTransaction;
import com.mahalaxmi.cycles.entity.Enquiry;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends MongoRepository<Expense, String> {
    List<Expense> findAllByOrderByCreatedAtDesc();
}
