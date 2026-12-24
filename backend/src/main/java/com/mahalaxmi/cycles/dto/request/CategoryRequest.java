package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CategoryRequest {
    @NotBlank(message = "Category name is required")
    private String name;
    private String description;
    private String artType = "spare";
    private Integer order;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getArtType() { return artType; }
    public void setArtType(String artType) { this.artType = artType; }
    public Integer getOrder() { return order; }
    public void setOrder(Integer order) { this.order = order; }
}
