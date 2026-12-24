package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class CreateSaleRequest {
    private String customerId;
    private String walkinName = "Walk-in Customer";
    private String walkinMobile;
    @NotEmpty(message = "Cart cannot be empty")
    @Valid
    private List<SaleLineRequest> items;
    @DecimalMin("0.00")
    private BigDecimal billDiscount = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal extraCharges = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal labourCharges = BigDecimal.ZERO;
    private String paymentMethod = "Cash";
    private String paymentMode = "Full";
    @DecimalMin("0.00")
    private BigDecimal paidAmount = BigDecimal.ZERO;
    private String notes;

    public static class SaleLineRequest {
        @NotBlank(message = "Product ID is required")
        private String productId;
        @NotNull @DecimalMin("1")
        private BigDecimal qty;
        @NotNull @DecimalMin("0.00")
        private BigDecimal unitPrice;
        @DecimalMin("0.00")
        private BigDecimal discount = BigDecimal.ZERO;

        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }
        public BigDecimal getQty() { return qty; }
        public void setQty(BigDecimal qty) { this.qty = qty; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public BigDecimal getDiscount() { return discount; }
        public void setDiscount(BigDecimal discount) { this.discount = discount; }
    }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getWalkinName() { return walkinName; }
    public void setWalkinName(String walkinName) { this.walkinName = walkinName; }
    public String getWalkinMobile() { return walkinMobile; }
    public void setWalkinMobile(String walkinMobile) { this.walkinMobile = walkinMobile; }
    public List<SaleLineRequest> getItems() { return items; }
    public void setItems(List<SaleLineRequest> items) { this.items = items; }
    public BigDecimal getBillDiscount() { return billDiscount; }
    public void setBillDiscount(BigDecimal billDiscount) { this.billDiscount = billDiscount; }
    public BigDecimal getExtraCharges() { return extraCharges; }
    public void setExtraCharges(BigDecimal extraCharges) { this.extraCharges = extraCharges; }
    public BigDecimal getLabourCharges() { return labourCharges; }
    public void setLabourCharges(BigDecimal labourCharges) { this.labourCharges = labourCharges; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public BigDecimal getPaidAmount() { return paidAmount; }
    public void setPaidAmount(BigDecimal paidAmount) { this.paidAmount = paidAmount; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
