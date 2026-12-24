package com.mahalaxmi.cycles.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Document(collection = "businessSettings")
public class BusinessSettings {
    @Id
    private String id = "DEFAULT";
    private String shopName = "MahaLaxmi Cycles";
    private String phone = "9998597798";
    private String whatsapp = "9537272718";
    private String email = "tusharparekh222@gmail.com";
    private String address = "Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421";
    private String hours = "Mon – Sun: 9:00 AM – 8:30 PM";
    private String mapsQuery = "Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421";
    private String upiId = "9537272718@upi";
    private String logoUrl = "";
    private boolean nonGst = true;
    private boolean allowNegativeStock = false;
    private String invoicePrefix = "INV-";
    private String repairPrefix = "REP-";
    private String orderPrefix = "ORD-";
    private String customerPrefix = "CUST-";
    private String skuPrefix = "SKU-";
    private BigDecimal defaultLabourCharge = new BigDecimal("80.00");
    private BigDecimal defaultInspectionCharge = new BigDecimal("30.00");
    private String invoiceTerms = "1. Non-GST Retail Bill. 2. Check product & spares at delivery. 3. Warranty as per manufacturer terms.";
    private String returnPolicy = "Temporary Sales Return Policy: Unused items in original condition with original bill may be returned or exchanged within 7 days of purchase. Rubber gas pipes, electrical spares, and custom-fitted repair parts are non-returnable unless defective at delivery.";
    private boolean notifyLowStock = true;
    private boolean notifyRepairDone = true;
    private boolean emailNotificationsEnabled = true;
    @LastModifiedDate
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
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
    public boolean isNonGst() { return nonGst; }
    public void setNonGst(boolean nonGst) { this.nonGst = nonGst; }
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
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
