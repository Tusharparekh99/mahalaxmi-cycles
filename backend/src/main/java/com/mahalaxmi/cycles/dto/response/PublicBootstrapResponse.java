package com.mahalaxmi.cycles.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class PublicBootstrapResponse {
    private SettingsPublicDto settings;
    private List<CategoryResponse> categories;
    private List<ProductPublicDto> products;

    public static class SettingsPublicDto {
        public String shopName;
        public String phone;
        public String whatsapp;
        public String email;
        public String address;
        public String hours;
        public String mapsQuery;
        public String logoUrl;
    }

    public static class CategoryResponse {
        public String id;
        public String name;
        public String description;
        public int order;
        public boolean active;
        public String artType;
        public List<SubcategoryDto> subcategories;
    }

    public static class SubcategoryDto {
        public String id;
        public String name;
        public boolean active;
    }

    public static class ProductPublicDto {
        public String id;
        public String code;
        public String name;
        public String categoryId;
        public String subcategoryId;
        public String brand;
        public String description;
        public String specs;
        public String artType;
        public List<String> imageUrls;
        public BigDecimal sellingPrice;
        public BigDecimal stock;
        public BigDecimal minStock;
        public String unit;
    }

    public SettingsPublicDto getSettings() { return settings; }
    public void setSettings(SettingsPublicDto settings) { this.settings = settings; }
    public List<CategoryResponse> getCategories() { return categories; }
    public void setCategories(List<CategoryResponse> categories) { this.categories = categories; }
    public List<ProductPublicDto> getProducts() { return products; }
    public void setProducts(List<ProductPublicDto> products) { this.products = products; }
}
