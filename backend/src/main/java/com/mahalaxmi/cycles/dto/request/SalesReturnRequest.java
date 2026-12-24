package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class SalesReturnRequest {
    @NotBlank(message = "Invoice ID is required")
    private String invoiceId;
    @NotNull(message = "Item index is required")
    private Integer itemIndex;
    @NotNull @DecimalMin("1")
    private BigDecimal qty;
    @NotBlank(message = "Condition is required")
    private String condition;
    @NotBlank(message = "Return reason is required")
    private String reason;

    public String getInvoiceId() { return invoiceId; }
    public void setInvoiceId(String invoiceId) { this.invoiceId = invoiceId; }
    public Integer getItemIndex() { return itemIndex; }
    public void setItemIndex(Integer itemIndex) { this.itemIndex = itemIndex; }
    public BigDecimal getQty() { return qty; }
    public void setQty(BigDecimal qty) { this.qty = qty; }
    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
