package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.CreateSaleRequest;
import com.mahalaxmi.cycles.dto.request.SalesReturnRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.enums.PaymentMethod;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.*;
import com.mahalaxmi.cycles.util.MoneyUtil;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class SalesService {

    private final InvoiceRepository invoiceRepo;
    private final SalesReturnRepository returnRepo;
    private final ProductRepository productRepo;
    private final CustomerRepository customerRepo;
    private final PaymentRepository paymentRepo;
    private final BusinessSettingsRepository settingsRepo;
    private final CatalogService catalogService;
    private final SequenceService sequenceService;
    private final DtoMapper mapper;

    public SalesService(
            InvoiceRepository invoiceRepo,
            SalesReturnRepository returnRepo,
            ProductRepository productRepo,
            CustomerRepository customerRepo,
            PaymentRepository paymentRepo,
            BusinessSettingsRepository settingsRepo,
            CatalogService catalogService,
            SequenceService sequenceService,
            DtoMapper mapper) {
        this.invoiceRepo = invoiceRepo;
        this.returnRepo = returnRepo;
        this.productRepo = productRepo;
        this.customerRepo = customerRepo;
        this.paymentRepo = paymentRepo;
        this.settingsRepo = settingsRepo;
        this.catalogService = catalogService;
        this.sequenceService = sequenceService;
        this.mapper = mapper;
    }

    public List<AdminBootstrapResponse.InvoiceDto> listInvoices() {
        return invoiceRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toInvoiceDto).toList();
    }

    public List<AdminBootstrapResponse.SalesReturnDto> listReturns() {
        return returnRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toReturnDto).toList();
    }

    public AdminBootstrapResponse.InvoiceDto createSale(CreateSaleRequest req, String adminName) {
        BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);

        String walkinMob = MoneyUtil.cleanDigits(req.getWalkinMobile());
        if ((req.getCustomerId() == null || req.getCustomerId().isBlank() || "walkin".equalsIgnoreCase(req.getCustomerId()))
                && !walkinMob.isEmpty() && walkinMob.length() != 10) {
            throw new BadRequestException("Walk-in mobile number must be 10 digits or left blank.");
        }

        // First validate stock across all cart lines before mutating
        List<Invoice.InvoiceItemSnapshot> snapshots = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CreateSaleRequest.SaleLineRequest line : req.getItems()) {
            Product prod = productRepo.findById(line.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + line.getProductId()));
            if (!prod.isActive()) {
                throw new BadRequestException("Inactive product cannot be sold: " + prod.getName());
            }
            if (!settings.isAllowNegativeStock() && prod.getStock().compareTo(line.getQty()) < 0) {
                throw new BadRequestException("Insufficient stock for " + prod.getName() + " (Available: " + prod.getStock() + ")");
            }
            BigDecimal unitPrice = MoneyUtil.safeNonNeg(line.getUnitPrice());
            BigDecimal disc = MoneyUtil.safeNonNeg(line.getDiscount()).min(unitPrice);
            BigDecimal lineTotal = MoneyUtil.round(unitPrice.subtract(disc).multiply(line.getQty()));
            subtotal = subtotal.add(lineTotal);

            var snap = new Invoice.InvoiceItemSnapshot();
            snap.setProductId(prod.getId());
            snap.setCode(prod.getCode());
            snap.setName(prod.getName());
            snap.setQty(line.getQty());
            snap.setListedPrice(prod.getSellingPrice());
            snap.setUnitPrice(unitPrice);
            snap.setDiscount(disc);
            snap.setTotal(lineTotal);
            snap.setSupplierPrice(prod.getSupplierPrice());
            snapshots.add(snap);
        }

        subtotal = MoneyUtil.round(subtotal);
        BigDecimal billDisc = MoneyUtil.safeNonNeg(req.getBillDiscount());
        BigDecimal extra = MoneyUtil.safeNonNeg(req.getExtraCharges());
        BigDecimal labour = MoneyUtil.safeNonNeg(req.getLabourCharges());
        BigDecimal grandTotal = MoneyUtil.safeNonNeg(subtotal.subtract(billDisc).add(extra).add(labour));

        BigDecimal paid;
        if ("Pending".equalsIgnoreCase(req.getPaymentMode())) {
            paid = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else if ("Partial".equalsIgnoreCase(req.getPaymentMode())) {
            paid = MoneyUtil.safeNonNeg(req.getPaidAmount()).min(grandTotal);
            if (grandTotal.compareTo(BigDecimal.ZERO) > 0 && (paid.compareTo(BigDecimal.ZERO) <= 0 || paid.compareTo(grandTotal) >= 0)) {
                throw new BadRequestException("For Partial payment, paid amount must be > ₹0 and < Grand Total.");
            }
        } else {
            paid = grandTotal;
        }
        BigDecimal balance = MoneyUtil.safeNonNeg(grandTotal.subtract(paid));

        Customer cust = (req.getCustomerId() != null && !req.getCustomerId().isBlank() && !"walkin".equalsIgnoreCase(req.getCustomerId()))
                ? customerRepo.findById(req.getCustomerId()).orElse(null)
                : null;
        String custName = cust != null ? cust.getName() : (MoneyUtil.cleanText(req.getWalkinName()).isEmpty() ? "Walk-in Customer" : req.getWalkinName().trim());
        String custMobile = cust != null ? cust.getMobile() : walkinMob;
        String custAddr = cust != null ? (cust.getAddress() + (cust.getCity() != null && !cust.getCity().isBlank() ? ", " + cust.getCity() : "")) : "Counter Sale";

        String invId = sequenceService.nextPrefixedId("invoice", settings.getInvoicePrefix());
        String method = PaymentMethod.normalize(req.getPaymentMethod());
        String payStatus = balance.compareTo(BigDecimal.ZERO) <= 0 ? "Paid" : (paid.compareTo(BigDecimal.ZERO) > 0 ? "Partially Paid" : "Unpaid");

        for (Invoice.InvoiceItemSnapshot snap : snapshots) {
            catalogService.adjustStock(snap.getProductId(), snap.getQty().negate(), "Sale", invId, "POS Bill to " + custName, adminName);
        }

        Invoice inv = new Invoice();
        inv.setId(invId);
        inv.setDate(LocalDate.now().toString());
        inv.setCustomerId(cust != null ? cust.getId() : null);
        inv.setCustomerName(custName);
        inv.setCustomerMobile(custMobile);
        inv.setCustomerAddress(custAddr);
        inv.setType("Sale");
        inv.setStatus("Active");
        inv.setItems(snapshots);
        inv.setSubtotal(subtotal);
        inv.setBillDiscount(billDisc);
        inv.setExtraCharges(extra);
        inv.setLabourCharges(labour);
        inv.setGrandTotal(grandTotal);
        inv.setPaidAmount(paid);
        inv.setBalance(balance);
        inv.setPaymentMethod(method);
        inv.setPaymentStatus(payStatus);
        inv.setNotes(MoneyUtil.cleanText(req.getNotes()));
        Invoice saved = invoiceRepo.save(inv);

        if (paid.compareTo(BigDecimal.ZERO) > 0) {
            Payment p = new Payment();
            p.setId(sequenceService.nextPrefixedId("payment", "PAY-"));
            p.setDate(LocalDate.now().toString());
            p.setCustomerId(cust != null ? cust.getId() : null);
            p.setCustomerName(custName);
            p.setTargetType("Invoice");
            p.setTargetId(invId);
            p.setAmount(paid);
            p.setMethod(method);
            p.setStatus("Active");
            p.setNotes("POS Billing");
            paymentRepo.save(p);
        }
        return mapper.toInvoiceDto(saved);
    }

    public AdminBootstrapResponse.InvoiceDto cancelInvoice(String invId, String adminName) {
        Invoice inv = invoiceRepo.findById(invId).orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + invId));
        if ("Cancelled".equals(inv.getStatus())) return mapper.toInvoiceDto(inv);
        inv.setStatus("Cancelled");
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setBalance(BigDecimal.ZERO);
        voidInvoicePayments(inv.getId(), "Invoice cancelled");
        for (Invoice.InvoiceItemSnapshot it : inv.getItems()) {
            BigDecimal alreadyResalable = returnRepo.findByInvoiceIdAndProductId(inv.getId(), it.getProductId()).stream()
                    .filter(r -> "Resalable".equalsIgnoreCase(r.getCondition()))
                    .map(SalesReturn::getQty)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal toRestore = it.getQty().subtract(alreadyResalable).max(BigDecimal.ZERO);
            if (toRestore.compareTo(BigDecimal.ZERO) > 0) {
                catalogService.adjustStock(it.getProductId(), toRestore, "Sale Cancelled", inv.getId(), "Cancelled invoice restock", adminName);
            }
        }
        return mapper.toInvoiceDto(invoiceRepo.save(inv));
    }

    public AdminBootstrapResponse.InvoiceDto removeInvoiceItemToStock(String invId, int itemIndex, String adminName) {
        Invoice inv = invoiceRepo.findById(invId).orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + invId));
        if (!"Active".equals(inv.getStatus()) || itemIndex < 0 || itemIndex >= inv.getItems().size()) {
            throw new BadRequestException("Invalid invoice item index");
        }
        Invoice.InvoiceItemSnapshot removed = inv.getItems().remove(itemIndex);
        catalogService.adjustStock(removed.getProductId(), removed.getQty(), "Invoice Item Returned/Removed", inv.getId(), "Removed from invoice & restored to stock", adminName);

        SalesReturn sr = new SalesReturn();
        sr.setId(sequenceService.nextPrefixedId("salesReturn", "RET-"));
        sr.setInvoiceId(inv.getId());
        sr.setDate(LocalDate.now().toString());
        sr.setProductId(removed.getProductId());
        sr.setProductName(removed.getName());
        sr.setQty(removed.getQty());
        sr.setCondition("Resalable");
        sr.setRefundAmount(MoneyUtil.round(removed.getTotal()));
        sr.setReason("Returned from invoice preview");
        returnRepo.save(sr);

        if (inv.getItems().isEmpty()) {
            inv.setStatus("Cancelled");
            inv.setSubtotal(BigDecimal.ZERO);
            inv.setGrandTotal(BigDecimal.ZERO);
            inv.setPaidAmount(BigDecimal.ZERO);
            inv.setBalance(BigDecimal.ZERO);
            voidInvoicePayments(inv.getId(), "All items returned");
        } else {
            BigDecimal sub = inv.getItems().stream().map(Invoice.InvoiceItemSnapshot::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
            inv.setSubtotal(MoneyUtil.round(sub));
            inv.setGrandTotal(MoneyUtil.safeNonNeg(sub.subtract(inv.getBillDiscount()).add(inv.getExtraCharges()).add(inv.getLabourCharges())));
            inv.setBalance(MoneyUtil.safeNonNeg(inv.getGrandTotal().subtract(inv.getPaidAmount())));
            inv.setPaymentStatus(inv.getBalance().compareTo(BigDecimal.ZERO) <= 0 ? "Paid" : (inv.getPaidAmount().compareTo(BigDecimal.ZERO) > 0 ? "Partially Paid" : "Unpaid"));
        }
        return mapper.toInvoiceDto(invoiceRepo.save(inv));
    }

    public AdminBootstrapResponse.SalesReturnDto recordSalesReturn(SalesReturnRequest req, String adminName) {
        Invoice inv = invoiceRepo.findById(req.getInvoiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + req.getInvoiceId()));
        int idx = req.getItemIndex();
        if (idx < 0 || idx >= inv.getItems().size()) {
            throw new BadRequestException("Invalid item index");
        }
        Invoice.InvoiceItemSnapshot item = inv.getItems().get(idx);
        BigDecimal alreadyRet = returnRepo.findByInvoiceIdAndProductId(inv.getId(), item.getProductId()).stream()
                .map(SalesReturn::getQty)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal remaining = item.getQty().subtract(alreadyRet).max(BigDecimal.ZERO);
        if (req.getQty().compareTo(BigDecimal.ONE) < 0 || req.getQty().compareTo(remaining) > 0) {
            throw new BadRequestException("Returnable quantity remaining is " + remaining);
        }
        String reason = MoneyUtil.cleanText(req.getReason());
        if (reason.isEmpty()) throw new BadRequestException("Return reason cannot be blank.");

        String retId = sequenceService.nextPrefixedId("salesReturn", "RET-");
        BigDecimal refund = MoneyUtil.round(item.getTotal().divide(item.getQty(), 4, RoundingMode.HALF_UP).multiply(req.getQty()));
        if ("Resalable".equalsIgnoreCase(req.getCondition())) {
            catalogService.adjustStock(item.getProductId(), req.getQty(), "Sales Return (Resalable)", retId, "From " + inv.getId(), adminName);
        }
        SalesReturn sr = new SalesReturn();
        sr.setId(retId);
        sr.setInvoiceId(inv.getId());
        sr.setDate(LocalDate.now().toString());
        sr.setProductId(item.getProductId());
        sr.setProductName(item.getName());
        sr.setQty(req.getQty());
        sr.setCondition("Resalable".equalsIgnoreCase(req.getCondition()) ? "Resalable" : "Damaged");
        sr.setRefundAmount(refund);
        sr.setReason(reason);
        SalesReturn saved = returnRepo.save(sr);

        if (inv.getBalance().compareTo(BigDecimal.ZERO) > 0) {
            inv.setBalance(MoneyUtil.safeNonNeg(inv.getBalance().subtract(refund)));
            inv.setPaymentStatus(inv.getBalance().compareTo(BigDecimal.ZERO) <= 0 ? "Paid" : (inv.getPaidAmount().compareTo(BigDecimal.ZERO) > 0 ? "Partially Paid" : "Unpaid"));
            invoiceRepo.save(inv);
        }
        return mapper.toReturnDto(saved);
    }

    private void voidInvoicePayments(String invoiceId, String reasonNote) {
        List<Payment> pays = paymentRepo.findByTargetTypeAndTargetId("Invoice", invoiceId);
        for (Payment p : pays) {
            if (!"Voided".equals(p.getStatus())) {
                p.setStatus("Voided");
                p.setNotes((p.getNotes() != null && !p.getNotes().isBlank() ? p.getNotes() + " · " : "") + reasonNote);
                paymentRepo.save(p);
            }
        }
    }
}
