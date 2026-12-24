package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;
import java.util.List;

public class SupplierOrderRequest {
    @NotBlank(message = "Supplier name is required")
    private String supplierName;
    @NotBlank(message = "Supplier WhatsApp number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Supplier WhatsApp must be 10 digits")
    private String supplierWhatsapp;
    private String status = "Draft";
    private String notes;
    @NotEmpty(message = "Order must have at least one product")
    @Valid
    private List<OrderLine> items;

    public static class OrderLine {
        @NotBlank(message = "Product ID is required")
        private String productId;
        @NotNull @DecimalMin("1")
        private BigDecimal qty;
        @DecimalMin("0.00")
        private BigDecimal unitCost = BigDecimal.ZERO;

        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }
        public BigDecimal getQty() { return qty; }
        public void setQty(BigDecimal qty) { this.qty = qty; }
        public BigDecimal getUnitCost() { return unitCost; }
        public void setUnitCost(BigDecimal unitCost) { this.unitCost = unitCost; }
    }

    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }
    public String getSupplierWhatsapp() { return supplierWhatsapp; }
    public void setSupplierWhatsapp(String supplierWhatsapp) { this.supplierWhatsapp = supplierWhatsapp; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public List<OrderLine> getItems() { return items; }
    public void setItems(List<OrderLine> items) { this.items = items; }
}
