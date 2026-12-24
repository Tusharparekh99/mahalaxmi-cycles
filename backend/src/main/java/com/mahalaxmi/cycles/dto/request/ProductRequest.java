package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class ProductRequest {
    @NotBlank(message = "Product code / SKU is required")
    private String code;
    private String barcode;
    @NotBlank(message = "Product name is required")
    private String name;
    @NotBlank(message = "Category is required")
    private String categoryId;
    private String subcategoryId;
    @NotBlank(message = "Brand is required")
    private String brand;
    private String description;
    private String specs;
    private String artType = "bicycle";
    private List<String> imageUrls = new ArrayList<>();
    @NotNull(message = "Supplier price is required")
    @DecimalMin(value = "0.00", message = "Supplier price cannot be negative")
    private BigDecimal supplierPrice;
    @NotNull(message = "Minimum selling price is required")
    @DecimalMin(value = "0.00", message = "Minimum selling price cannot be negative")
    private BigDecimal minSellingPrice;
    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.00", message = "Selling price cannot be negative")
    private BigDecimal sellingPrice;
    @DecimalMin(value = "0.00")
    private BigDecimal discount = BigDecimal.ZERO;
    @DecimalMin(value = "0.00")
    private BigDecimal stock = BigDecimal.ZERO;
    @DecimalMin(value = "0.00")
    private BigDecimal minStock = new BigDecimal("2");
    private String unit = "Piece";
    private boolean arrived = true;
    private boolean active = true;
    private String notes;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getSubcategoryId() { return subcategoryId; }
    public void setSubcategoryId(String subcategoryId) { this.subcategoryId = subcategoryId; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSpecs() { return specs; }
    public void setSpecs(String specs) { this.specs = specs; }
    public String getArtType() { return artType; }
    public void setArtType(String artType) { this.artType = artType; }
    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
    public BigDecimal getSupplierPrice() { return supplierPrice; }
    public void setSupplierPrice(BigDecimal supplierPrice) { this.supplierPrice = supplierPrice; }
    public BigDecimal getMinSellingPrice() { return minSellingPrice; }
    public void setMinSellingPrice(BigDecimal minSellingPrice) { this.minSellingPrice = minSellingPrice; }
    public BigDecimal getSellingPrice() { return sellingPrice; }
    public void setSellingPrice(BigDecimal sellingPrice) { this.sellingPrice = sellingPrice; }
    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }
    public BigDecimal getStock() { return stock; }
    public void setStock(BigDecimal stock) { this.stock = stock; }
    public BigDecimal getMinStock() { return minStock; }
    public void setMinStock(BigDecimal minStock) { this.minStock = minStock; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public boolean isArrived() { return arrived; }
    public void setArrived(boolean arrived) { this.arrived = arrived; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
