package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class StockAdjustRequest {
    @NotBlank(message = "Product ID is required")
    private String productId;
    @NotNull(message = "Delta quantity is required")
    private BigDecimal delta;
    @NotBlank(message = "Remarks are required")
    private String remarks;

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public BigDecimal getDelta() { return delta; }
    public void setDelta(BigDecimal delta) { this.delta = delta; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
