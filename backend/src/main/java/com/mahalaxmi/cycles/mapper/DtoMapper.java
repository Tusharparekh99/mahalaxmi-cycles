package com.mahalaxmi.cycles.mapper;

import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ProductResponse;
import com.mahalaxmi.cycles.dto.response.PublicBootstrapResponse;
import com.mahalaxmi.cycles.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DtoMapper {

    public PublicBootstrapResponse.SettingsPublicDto toPublicSettings(BusinessSettings s) {
        var dto = new PublicBootstrapResponse.SettingsPublicDto();
        dto.shopName = s.getShopName();
        dto.phone = s.getPhone();
        dto.whatsapp = s.getWhatsapp();
        dto.email = s.getEmail();
        dto.address = s.getAddress();
        dto.hours = s.getHours();
        dto.mapsQuery = s.getMapsQuery();
        dto.logoUrl = s.getLogoUrl();
        return dto;
    }

    public AdminBootstrapResponse.SettingsDto toAdminSettings(BusinessSettings s) {
        var dto = new AdminBootstrapResponse.SettingsDto();
        dto.shopName = s.getShopName();
        dto.phone = s.getPhone();
        dto.whatsapp = s.getWhatsapp();
        dto.email = s.getEmail();
        dto.address = s.getAddress();
        dto.hours = s.getHours();
        dto.mapsQuery = s.getMapsQuery();
        dto.upiId = s.getUpiId();
        dto.logoUrl = s.getLogoUrl();
        dto.nonGst = s.isNonGst();
        dto.allowNegativeStock = s.isAllowNegativeStock();
        dto.invoicePrefix = s.getInvoicePrefix();
        dto.repairPrefix = s.getRepairPrefix();
        dto.orderPrefix = s.getOrderPrefix();
        dto.customerPrefix = s.getCustomerPrefix();
        dto.skuPrefix = s.getSkuPrefix();
        dto.defaultLabourCharge = s.getDefaultLabourCharge();
        dto.defaultInspectionCharge = s.getDefaultInspectionCharge();
        dto.invoiceTerms = s.getInvoiceTerms();
        dto.returnPolicy = s.getReturnPolicy();
        dto.notifyLowStock = s.isNotifyLowStock();
        dto.notifyRepairDone = s.isNotifyRepairDone();
        dto.emailNotificationsEnabled = s.isEmailNotificationsEnabled();
        return dto;
    }

    public PublicBootstrapResponse.CategoryResponse toCategoryDto(Category c) {
        var dto = new PublicBootstrapResponse.CategoryResponse();
        dto.id = c.getId();
        dto.name = c.getName();
        dto.description = c.getDescription();
        dto.order = c.getOrder();
        dto.active = c.isActive();
        dto.artType = c.getArtType();
        dto.subcategories = (c.getSubcategories() == null ? List.<Category.Subcategory>of() : c.getSubcategories())
                .stream().map(sc -> {
                    var s = new PublicBootstrapResponse.SubcategoryDto();
                    s.id = sc.getId();
                    s.name = sc.getName();
                    s.active = sc.isActive();
                    return s;
                }).toList();
        return dto;
    }

    public PublicBootstrapResponse.ProductPublicDto toPublicProduct(Product p) {
        var dto = new PublicBootstrapResponse.ProductPublicDto();
        dto.id = p.getId();
        dto.code = p.getCode();
        dto.name = p.getName();
        dto.categoryId = p.getCategoryId();
        dto.subcategoryId = p.getSubcategoryId();
        dto.brand = p.getBrand();
        dto.description = p.getDescription();
        dto.specs = p.getSpecs();
        dto.artType = p.getArtType();
        dto.imageUrls = p.getImageUrls();
        dto.sellingPrice = p.getSellingPrice();
        dto.stock = p.getStock();
        dto.minStock = p.getMinStock();
        dto.unit = p.getUnit();
        return dto;
    }

    public ProductResponse toAdminProduct(Product p) {
        var dto = new ProductResponse();
        dto.setId(p.getId());
        dto.setCode(p.getCode());
        dto.setBarcode(p.getBarcode());
        dto.setName(p.getName());
        dto.setCategoryId(p.getCategoryId());
        dto.setSubcategoryId(p.getSubcategoryId());
        dto.setBrand(p.getBrand());
        dto.setDescription(p.getDescription());
        dto.setSpecs(p.getSpecs());
        dto.setArtType(p.getArtType());
        dto.setImageUrls(p.getImageUrls());
        dto.setSupplierPrice(p.getSupplierPrice());
        dto.setMinSellingPrice(p.getMinSellingPrice());
        dto.setSellingPrice(p.getSellingPrice());
        dto.setDiscount(p.getDiscount());
        dto.setStock(p.getStock());
        dto.setMinStock(p.getMinStock());
        dto.setUnit(p.getUnit());
        dto.setArrived(p.isArrived());
        dto.setActive(p.isActive());
        dto.setNotes(p.getNotes());
        return dto;
    }

    public AdminBootstrapResponse.AdminSummaryDto toAdminSummary(AdminUser a) {
        var dto = new AdminBootstrapResponse.AdminSummaryDto();
        dto.id = a.getId();
        dto.name = a.getName();
        dto.usernames = a.getUsernames();
        dto.email = a.getEmail();
        return dto;
    }

    public AdminBootstrapResponse.CustomerDto toCustomerDto(Customer c) {
        var dto = new AdminBootstrapResponse.CustomerDto();
        dto.id = c.getId();
        dto.name = c.getName();
        dto.mobile = c.getMobile();
        dto.whatsapp = c.getWhatsapp();
        dto.email = c.getEmail();
        dto.address = c.getAddress();
        dto.city = c.getCity();
        dto.state = c.getState();
        dto.pin = c.getPin();
        dto.createdAt = c.getCreatedDate();
        dto.active = c.isActive();
        dto.notes = c.getNotes();
        return dto;
    }

    public AdminBootstrapResponse.SupplierOrderDto toOrderDto(SupplierOrder o) {
        var dto = new AdminBootstrapResponse.SupplierOrderDto();
        dto.id = o.getId();
        dto.supplierName = o.getSupplierName();
        dto.supplierWhatsapp = o.getSupplierWhatsapp();
        dto.status = o.getStatus();
        dto.date = o.getDate();
        dto.notes = o.getNotes();
        dto.items = o.getItems().stream().map(it -> {
            var line = new AdminBootstrapResponse.OrderItemDto();
            line.productId = it.getProductId();
            line.name = it.getName();
            line.qty = it.getQty();
            line.unitCost = it.getUnitCost();
            return line;
        }).toList();
        return dto;
    }

    public AdminBootstrapResponse.InvoiceDto toInvoiceDto(Invoice i) {
        var dto = new AdminBootstrapResponse.InvoiceDto();
        dto.id = i.getId();
        dto.date = i.getDate();
        dto.customerId = i.getCustomerId();
        dto.customerName = i.getCustomerName();
        dto.customerMobile = i.getCustomerMobile();
        dto.customerAddress = i.getCustomerAddress();
        dto.type = i.getType();
        dto.status = i.getStatus();
        dto.items = i.getItems().stream().map(it -> {
            var s = new AdminBootstrapResponse.InvoiceItemDto();
            s.productId = it.getProductId();
            s.code = it.getCode();
            s.name = it.getName();
            s.qty = it.getQty();
            s.listedPrice = it.getListedPrice();
            s.unitPrice = it.getUnitPrice();
            s.discount = it.getDiscount();
            s.total = it.getTotal();
            s.supplierPrice = it.getSupplierPrice();
            return s;
        }).toList();
        dto.subtotal = i.getSubtotal();
        dto.billDiscount = i.getBillDiscount();
        dto.extraCharges = i.getExtraCharges();
        dto.labourCharges = i.getLabourCharges();
        dto.grandTotal = i.getGrandTotal();
        dto.paidAmount = i.getPaidAmount();
        dto.balance = i.getBalance();
        dto.paymentMethod = i.getPaymentMethod();
        dto.paymentStatus = i.getPaymentStatus();
        dto.notes = i.getNotes();
        return dto;
    }

    public AdminBootstrapResponse.SalesReturnDto toReturnDto(SalesReturn sr) {
        var dto = new AdminBootstrapResponse.SalesReturnDto();
        dto.id = sr.getId();
        dto.invoiceId = sr.getInvoiceId();
        dto.date = sr.getDate();
        dto.productId = sr.getProductId();
        dto.productName = sr.getProductName();
        dto.qty = sr.getQty();
        dto.condition = sr.getCondition();
        dto.refundAmount = sr.getRefundAmount();
        dto.reason = sr.getReason();
        return dto;
    }

    public AdminBootstrapResponse.RepairJobDto toRepairDto(RepairJob r) {
        var dto = new AdminBootstrapResponse.RepairJobDto();
        dto.id = r.getId();
        dto.customerId = r.getCustomerId();
        dto.customerName = r.getCustomerName();
        dto.customerMobile = r.getCustomerMobile();
        dto.productType = r.getProductType();
        dto.brand = r.getBrand();
        dto.model = r.getModel();
        dto.description = r.getDescription();
        dto.complaint = r.getComplaint();
        dto.accessoriesReceived = r.getAccessoriesReceived();
        dto.condition = r.getCondition();
        dto.dateReceived = r.getDateReceived();
        dto.expectedDelivery = r.getExpectedDelivery();
        dto.estimatedCharges = r.getEstimatedCharges();
        dto.diagnosis = r.getDiagnosis();
        dto.workDetails = r.getWorkDetails();
        dto.spareParts = r.getSpareParts().stream().map(sp -> {
            var s = new AdminBootstrapResponse.RepairSpareDto();
            s.productId = sp.getProductId();
            s.code = sp.getCode();
            s.name = sp.getName();
            s.qty = sp.getQty();
            s.unitPrice = sp.getUnitPrice();
            s.isCustom = sp.isCustom();
            return s;
        }).toList();
        dto.inspectionCharges = r.getInspectionCharges();
        dto.labourCharges = r.getLabourCharges();
        dto.additionalCharges = r.getAdditionalCharges();
        dto.discount = r.getDiscount();
        dto.totalCost = r.getTotalCost();
        dto.advancePaid = r.getAdvancePaid();
        dto.paidAmount = r.getPaidAmount();
        dto.balance = r.getBalance();
        dto.status = r.getStatus();
        dto.invoiceId = r.getInvoiceId();
        dto.customerNotes = r.getCustomerNotes();
        dto.repairNotes = r.getRepairNotes();
        return dto;
    }

    public AdminBootstrapResponse.PaymentDto toPaymentDto(Payment p) {
        var dto = new AdminBootstrapResponse.PaymentDto();
        dto.id = p.getId();
        dto.date = p.getDate();
        dto.customerId = p.getCustomerId();
        dto.customerName = p.getCustomerName();
        dto.targetType = p.getTargetType();
        dto.targetId = p.getTargetId();
        dto.amount = p.getAmount();
        dto.method = p.getMethod();
        dto.reference = p.getReference();
        dto.status = p.getStatus();
        dto.notes = p.getNotes();
        return dto;
    }

    public AdminBootstrapResponse.ExpenseDto toExpenseDto(Expense e) {
        var dto = new AdminBootstrapResponse.ExpenseDto();
        dto.id = e.getId();
        dto.date = e.getDate();
        dto.category = e.getCategory();
        dto.description = e.getDescription();
        dto.amount = e.getAmount();
        dto.method = e.getMethod();
        dto.reference = e.getReference();
        dto.notes = e.getNotes();
        return dto;
    }

    public AdminBootstrapResponse.InventoryTxDto toInventoryTxDto(InventoryTransaction tx) {
        var dto = new AdminBootstrapResponse.InventoryTxDto();
        dto.id = tx.getId();
        dto.date = tx.getDate();
        dto.productId = tx.getProductId();
        dto.productName = tx.getProductName();
        dto.type = tx.getType();
        dto.prevQty = tx.getPrevQty();
        dto.delta = tx.getDelta();
        dto.newQty = tx.getNewQty();
        dto.ref = tx.getRef();
        dto.user = tx.getUser();
        dto.remarks = tx.getRemarks();
        return dto;
    }

    public AdminBootstrapResponse.EnquiryDto toEnquiryDto(Enquiry eq) {
        var dto = new AdminBootstrapResponse.EnquiryDto();
        dto.id = eq.getId();
        dto.date = eq.getDate();
        dto.name = eq.getName();
        dto.mobile = eq.getMobile();
        dto.email = eq.getEmail();
        dto.topic = eq.getTopic();
        dto.message = eq.getMessage();
        dto.status = eq.getStatus();
        return dto;
    }
}
