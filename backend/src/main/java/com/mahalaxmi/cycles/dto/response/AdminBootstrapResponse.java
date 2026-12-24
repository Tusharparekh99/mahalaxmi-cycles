package com.mahalaxmi.cycles.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class AdminBootstrapResponse {
    public List<AdminSummaryDto> admins;
    public SettingsDto settings;
    public List<PublicBootstrapResponse.CategoryResponse> categories;
    public List<ProductResponse> products;
    public List<CustomerDto> customers;
    public List<SupplierOrderDto> supplierOrders;
    public List<InvoiceDto> invoices;
    public List<SalesReturnDto> salesReturns;
    public List<RepairJobDto> repairs;
    public List<PaymentDto> payments;
    public List<String> expenseCategories;
    public List<ExpenseDto> expenses;
    public List<InventoryTxDto> stockLedger;
    public List<EnquiryDto> enquiries;

    public static class AdminSummaryDto {
        public String id;
        public String name;
        public List<String> usernames;
        public String email;
    }

    public static class SettingsDto {
        public String shopName;
        public String phone;
        public String whatsapp;
        public String email;
        public String address;
        public String hours;
        public String mapsQuery;
        public String upiId;
        public String logoUrl;
        public boolean nonGst;
        public boolean allowNegativeStock;
        public String invoicePrefix;
        public String repairPrefix;
        public String orderPrefix;
        public String customerPrefix;
        public String skuPrefix;
        public BigDecimal defaultLabourCharge;
        public BigDecimal defaultInspectionCharge;
        public String invoiceTerms;
        public String returnPolicy;
        public boolean notifyLowStock;
        public boolean notifyRepairDone;
        public boolean emailNotificationsEnabled;
    }

    public static class CustomerDto {
        public String id;
        public String name;
        public String mobile;
        public String whatsapp;
        public String email;
        public String address;
        public String city;
        public String state;
        public String pin;
        public String createdAt;
        public boolean active;
        public String notes;
    }

    public static class SupplierOrderDto {
        public String id;
        public String supplierName;
        public String supplierWhatsapp;
        public String status;
        public String date;
        public String notes;
        public List<OrderItemDto> items;
    }

    public static class OrderItemDto {
        public String productId;
        public String name;
        public BigDecimal qty;
        public BigDecimal unitCost;
    }

    public static class InvoiceDto {
        public String id;
        public String date;
        public String customerId;
        public String customerName;
        public String customerMobile;
        public String customerAddress;
        public String type;
        public String status;
        public List<InvoiceItemDto> items;
        public BigDecimal subtotal;
        public BigDecimal billDiscount;
        public BigDecimal extraCharges;
        public BigDecimal labourCharges;
        public BigDecimal grandTotal;
        public BigDecimal paidAmount;
        public BigDecimal balance;
        public String paymentMethod;
        public String paymentStatus;
        public String notes;
    }

    public static class InvoiceItemDto {
        public String productId;
        public String code;
        public String name;
        public BigDecimal qty;
        public BigDecimal listedPrice;
        public BigDecimal unitPrice;
        public BigDecimal discount;
        public BigDecimal total;
        public BigDecimal supplierPrice;
    }

    public static class SalesReturnDto {
        public String id;
        public String invoiceId;
        public String date;
        public String productId;
        public String productName;
        public BigDecimal qty;
        public String condition;
        public BigDecimal refundAmount;
        public String reason;
    }

    public static class RepairJobDto {
        public String id;
        public String customerId;
        public String customerName;
        public String customerMobile;
        public String productType;
        public String brand;
        public String model;
        public String description;
        public String complaint;
        public String accessoriesReceived;
        public String condition;
        public String dateReceived;
        public String expectedDelivery;
        public BigDecimal estimatedCharges;
        public String diagnosis;
        public String workDetails;
        public List<RepairSpareDto> spareParts;
        public BigDecimal inspectionCharges;
        public BigDecimal labourCharges;
        public BigDecimal additionalCharges;
        public BigDecimal discount;
        public BigDecimal totalCost;
        public BigDecimal advancePaid;
        public BigDecimal paidAmount;
        public BigDecimal balance;
        public String status;
        public String invoiceId;
        public String customerNotes;
        public String repairNotes;
    }

    public static class RepairSpareDto {
        public String productId;
        public String code;
        public String name;
        public BigDecimal qty;
        public BigDecimal unitPrice;
        public boolean isCustom;
    }

    public static class PaymentDto {
        public String id;
        public String date;
        public String customerId;
        public String customerName;
        public String targetType;
        public String targetId;
        public BigDecimal amount;
        public String method;
        public String reference;
        public String status;
        public String notes;
    }

    public static class ExpenseDto {
        public String id;
        public String date;
        public String category;
        public String description;
        public BigDecimal amount;
        public String method;
        public String reference;
        public String notes;
    }

    public static class InventoryTxDto {
        public String id;
        public String date;
        public String productId;
        public String productName;
        public String type;
        public BigDecimal prevQty;
        public BigDecimal delta;
        public BigDecimal newQty;
        public String ref;
        public String user;
        public String remarks;
    }

    public static class EnquiryDto {
        public String id;
        public String date;
        public String name;
        public String mobile;
        public String email;
        public String topic;
        public String message;
        public String status;
    }
}
