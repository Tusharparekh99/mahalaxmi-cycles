package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public class SettingsRequest {
    @NotBlank(message = "Business name is required")
    private String shopName;
    @NotBlank @Pattern(regexp = "^[0-9]{10}$", message = "Call phone must be 10 digits")
    private String phone;
    @NotBlank @Pattern(regexp = "^[0-9]{10}$", message = "WhatsApp number must be 10 digits")
    private String whatsapp;
    @NotBlank @Email(message = "Valid email is required")
    private String email;
    @NotBlank(message = "Shop address is required")
    private String address;
    private String hours;
    private String mapsQuery;
    private String upiId;
    private String logoUrl;
    private boolean allowNegativeStock;
    private String invoicePrefix;
    private String repairPrefix;
    private String orderPrefix;
    private String customerPrefix;
    private String skuPrefix;
    @DecimalMin("0.00")
    private BigDecimal defaultLabourCharge;
    @DecimalMin("0.00")
    private BigDecimal defaultInspectionCharge;
    private String invoiceTerms;
    private String returnPolicy;
    private boolean notifyLowStock;
    private boolean notifyRepairDone;
    private boolean emailNotificationsEnabled;

    public String getShopName() { return shopName; }
    public void setShopName(String shopName) { this.shopName = shopName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getHours() { return hours; }
    public void setHours(String hours) { this.hours = hours; }
    public String getMapsQuery() { return mapsQuery; }
    public void setMapsQuery(String mapsQuery) { this.mapsQuery = mapsQuery; }
    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
    public boolean isAllowNegativeStock() { return allowNegativeStock; }
    public void setAllowNegativeStock(boolean allowNegativeStock) { this.allowNegativeStock = allowNegativeStock; }
    public String getInvoicePrefix() { return invoicePrefix; }
    public void setInvoicePrefix(String invoicePrefix) { this.invoicePrefix = invoicePrefix; }
    public String getRepairPrefix() { return repairPrefix; }
    public void setRepairPrefix(String repairPrefix) { this.repairPrefix = repairPrefix; }
    public String getOrderPrefix() { return orderPrefix; }
    public void setOrderPrefix(String orderPrefix) { this.orderPrefix = orderPrefix; }
    public String getCustomerPrefix() { return customerPrefix; }
    public void setCustomerPrefix(String customerPrefix) { this.customerPrefix = customerPrefix; }
    public String getSkuPrefix() { return skuPrefix; }
    public void setSkuPrefix(String skuPrefix) { this.skuPrefix = skuPrefix; }
    public BigDecimal getDefaultLabourCharge() { return defaultLabourCharge; }
    public void setDefaultLabourCharge(BigDecimal defaultLabourCharge) { this.defaultLabourCharge = defaultLabourCharge; }
    public BigDecimal getDefaultInspectionCharge() { return defaultInspectionCharge; }
    public void setDefaultInspectionCharge(BigDecimal defaultInspectionCharge) { this.defaultInspectionCharge = defaultInspectionCharge; }
    public String getInvoiceTerms() { return invoiceTerms; }
    public void setInvoiceTerms(String invoiceTerms) { this.invoiceTerms = invoiceTerms; }
    public String getReturnPolicy() { return returnPolicy; }
    public void setReturnPolicy(String returnPolicy) { this.returnPolicy = returnPolicy; }
    public boolean isNotifyLowStock() { return notifyLowStock; }
    public void setNotifyLowStock(boolean notifyLowStock) { this.notifyLowStock = notifyLowStock; }
    public boolean isNotifyRepairDone() { return notifyRepairDone; }
    public void setNotifyRepairDone(boolean notifyRepairDone) { this.notifyRepairDone = notifyRepairDone; }
    public boolean isEmailNotificationsEnabled() { return emailNotificationsEnabled; }
    public void setEmailNotificationsEnabled(boolean emailNotificationsEnabled) { this.emailNotificationsEnabled = emailNotificationsEnabled; }
}
