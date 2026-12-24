package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public class RepairCreateRequest {
    private String customerId;
    @NotBlank(message = "Customer name is required")
    private String customerName;
    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be 10 digits")
    private String customerMobile;
    @NotBlank(message = "Product type is required")
    private String productType;
    private String brand;
    private String model;
    private String description;
    @NotBlank(message = "Problem / complaint is required")
    private String complaint;
    private String accessoriesReceived;
    private String condition;
    private String expectedDelivery;
    @DecimalMin("0.00")
    private BigDecimal estimatedCharges = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal advancePaid = BigDecimal.ZERO;
    private String advanceMethod = "Cash";
    private String customerNotes;

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerMobile() { return customerMobile; }
    public void setCustomerMobile(String customerMobile) { this.customerMobile = customerMobile; }
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getComplaint() { return complaint; }
    public void setComplaint(String complaint) { this.complaint = complaint; }
    public String getAccessoriesReceived() { return accessoriesReceived; }
    public void setAccessoriesReceived(String accessoriesReceived) { this.accessoriesReceived = accessoriesReceived; }
    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }
    public String getExpectedDelivery() { return expectedDelivery; }
    public void setExpectedDelivery(String expectedDelivery) { this.expectedDelivery = expectedDelivery; }
    public BigDecimal getEstimatedCharges() { return estimatedCharges; }
    public void setEstimatedCharges(BigDecimal estimatedCharges) { this.estimatedCharges = estimatedCharges; }
    public BigDecimal getAdvancePaid() { return advancePaid; }
    public void setAdvancePaid(BigDecimal advancePaid) { this.advancePaid = advancePaid; }
    public String getAdvanceMethod() { return advanceMethod; }
    public void setAdvanceMethod(String advanceMethod) { this.advanceMethod = advanceMethod; }
    public String getCustomerNotes() { return customerNotes; }
    public void setCustomerNotes(String customerNotes) { this.customerNotes = customerNotes; }
}
