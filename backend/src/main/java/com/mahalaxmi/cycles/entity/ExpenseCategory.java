package com.mahalaxmi.cycles.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "expenseCategories")
public class ExpenseCategory {
    @Id
    private String id;
    @Indexed(unique = true)
    private String name;

    public ExpenseCategory() {}
    public ExpenseCategory(String name) {
        this.name = name;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
