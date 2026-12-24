package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class PricingUpdateRequest {
    @NotNull @DecimalMin("0.00")
    private BigDecimal supplierPrice;
    @NotNull @DecimalMin("0.00")
    private BigDecimal minSellingPrice;
    @NotNull @DecimalMin("0.00")
    private BigDecimal sellingPrice;

    public BigDecimal getSupplierPrice() { return supplierPrice; }
    public void setSupplierPrice(BigDecimal supplierPrice) { this.supplierPrice = supplierPrice; }
    public BigDecimal getMinSellingPrice() { return minSellingPrice; }
    public void setMinSellingPrice(BigDecimal minSellingPrice) { this.minSellingPrice = minSellingPrice; }
    public BigDecimal getSellingPrice() { return sellingPrice; }
    public void setSellingPrice(BigDecimal sellingPrice) { this.sellingPrice = sellingPrice; }
}
