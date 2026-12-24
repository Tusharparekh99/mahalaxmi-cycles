package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.CustomerRequest;
import com.mahalaxmi.cycles.dto.request.ExpenseRequest;
import com.mahalaxmi.cycles.dto.request.PaymentRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.enums.PaymentMethod;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.DuplicateResourceException;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.*;
import com.mahalaxmi.cycles.util.MoneyUtil;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class FinanceService {

    private final CustomerRepository customerRepo;
    private final InvoiceRepository invoiceRepo;
    private final RepairJobRepository repairRepo;
    private final PaymentRepository paymentRepo;
    private final ExpenseRepository expenseRepo;
    private final ExpenseCategoryRepository expenseCatRepo;
    private final BusinessSettingsRepository settingsRepo;
    private final SequenceService sequenceService;
    private final DtoMapper mapper;

    public FinanceService(
            CustomerRepository customerRepo,
            InvoiceRepository invoiceRepo,
            RepairJobRepository repairRepo,
            PaymentRepository paymentRepo,
            ExpenseRepository expenseRepo,
            ExpenseCategoryRepository expenseCatRepo,
            BusinessSettingsRepository settingsRepo,
            SequenceService sequenceService,
            DtoMapper mapper) {
        this.customerRepo = customerRepo;
        this.invoiceRepo = invoiceRepo;
        this.repairRepo = repairRepo;
        this.paymentRepo = paymentRepo;
        this.expenseRepo = expenseRepo;
        this.expenseCatRepo = expenseCatRepo;
        this.settingsRepo = settingsRepo;
        this.sequenceService = sequenceService;
        this.mapper = mapper;
    }

    public List<AdminBootstrapResponse.CustomerDto> listCustomers() {
        return customerRepo.findAll().stream().map(mapper::toCustomerDto).toList();
    }

    public AdminBootstrapResponse.CustomerDto createCustomer(CustomerRequest req) {
        String name = MoneyUtil.cleanText(req.getName());
        String mob = MoneyUtil.cleanDigits(req.getMobile());
        String wa = MoneyUtil.cleanDigits(req.getWhatsapp());
        if (name.isEmpty() || mob.length() != 10 || (!wa.isEmpty() && wa.length() != 10)) {
            throw new BadRequestException("Enter Customer Name and valid 10-digit Mobile/WhatsApp number.");
        }
        if (customerRepo.findByMobile(mob).isPresent()) {
            throw new DuplicateResourceException("A customer with mobile " + mob + " is already registered!");
        }
        BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);
        Customer c = new Customer();
        c.setId(sequenceService.nextPrefixedId("customer", settings.getCustomerPrefix()));
        c.setName(name);
        c.setMobile(mob);
        c.setWhatsapp(wa.isEmpty() ? mob : wa);
        c.setEmail(MoneyUtil.cleanText(req.getEmail()));
        c.setAddress(MoneyUtil.cleanText(req.getAddress()));
        c.setCity(MoneyUtil.cleanText(req.getCity()));
        c.setState(MoneyUtil.cleanText(req.getState()));
        c.setPin(MoneyUtil.cleanText(req.getPin()));
        c.setCreatedDate(LocalDate.now().toString());
        c.setActive(true);
        c.setNotes(MoneyUtil.cleanText(req.getNotes()));
        return mapper.toCustomerDto(customerRepo.save(c));
    }

    public AdminBootstrapResponse.CustomerDto updateCustomer(String id, CustomerRequest req) {
        Customer c = customerRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
        String name = MoneyUtil.cleanText(req.getName());
        String mob = MoneyUtil.cleanDigits(req.getMobile());
        String wa = MoneyUtil.cleanDigits(req.getWhatsapp());
        if (name.isEmpty() || mob.length() != 10 || (!wa.isEmpty() && wa.length() != 10)) {
            throw new BadRequestException("Enter Customer Name and valid 10-digit Mobile/WhatsApp number.");
        }
        customerRepo.findByMobile(mob).ifPresent(dup -> {
            if (!dup.getId().equals(id)) {
                throw new DuplicateResourceException("Another customer already uses mobile " + mob);
            }
        });
        c.setName(name);
        c.setMobile(mob);
        c.setWhatsapp(wa.isEmpty() ? mob : wa);
        c.setEmail(MoneyUtil.cleanText(req.getEmail()));
        c.setAddress(MoneyUtil.cleanText(req.getAddress()));
        c.setCity(MoneyUtil.cleanText(req.getCity()));
        c.setState(MoneyUtil.cleanText(req.getState()));
        c.setPin(MoneyUtil.cleanText(req.getPin()));
        if (req.getNotes() != null) c.setNotes(req.getNotes().trim());
        return mapper.toCustomerDto(customerRepo.save(c));
    }

    public AdminBootstrapResponse.CustomerDto toggleCustomerActive(String id) {
        Customer c = customerRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
        c.setActive(!c.isActive());
        return mapper.toCustomerDto(customerRepo.save(c));
    }

    public AdminBootstrapResponse.CustomerDto updateCustomerNotes(String id, String notes) {
        Customer c = customerRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
        c.setNotes(MoneyUtil.cleanText(notes));
        return mapper.toCustomerDto(customerRepo.save(c));
    }

    public List<AdminBootstrapResponse.PaymentDto> listPayments() {
        return paymentRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toPaymentDto).toList();
    }

    public AdminBootstrapResponse.PaymentDto recordPayment(PaymentRequest req) {
        BigDecimal amt = MoneyUtil.safeNonNeg(req.getAmount());
        if (amt.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero.");
        }
        String customerId;
        String customerName;

        if ("Invoice".equalsIgnoreCase(req.getTargetType())) {
            Invoice inv = invoiceRepo.findById(req.getTargetId())
                    .orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + req.getTargetId()));
            if ("Cancelled".equals(inv.getStatus())) {
                throw new BadRequestException("Cannot record payment on a cancelled invoice.");
            }
            amt = amt.min(inv.getBalance());
            if (amt.compareTo(BigDecimal.ZERO) <= 0) throw new BadRequestException("Invoice already settled.");
            inv.setPaidAmount(MoneyUtil.round(inv.getPaidAmount().add(amt)));
            inv.setBalance(MoneyUtil.safeNonNeg(inv.getBalance().subtract(amt)));
            inv.setPaymentStatus(inv.getBalance().compareTo(BigDecimal.ZERO) <= 0 ? "Paid" : "Partially Paid");
            invoiceRepo.save(inv);
            customerId = inv.getCustomerId();
            customerName = inv.getCustomerName();
        } else if ("Repair".equalsIgnoreCase(req.getTargetType())) {
            RepairJob job = repairRepo.findById(req.getTargetId())
                    .orElseThrow(() -> new ResourceNotFoundException("Repair job not found: " + req.getTargetId()));
            if ("Cancelled".equals(job.getStatus())) {
                throw new BadRequestException("Cannot record payment on a cancelled repair job.");
            }
            amt = amt.min(job.getBalance());
            if (amt.compareTo(BigDecimal.ZERO) <= 0) throw new BadRequestException("Repair balance already settled.");
            job.setPaidAmount(MoneyUtil.round(job.getPaidAmount().add(amt)));
            RepairService.recalc(job);
            repairRepo.save(job);
            customerId = job.getCustomerId();
            customerName = job.getCustomerName();
        } else {
            throw new BadRequestException("Invalid payment target type: " + req.getTargetType());
        }

        Payment p = new Payment();
        p.setId(sequenceService.nextPrefixedId("payment", "PAY-"));
        p.setDate(LocalDate.now().toString());
        p.setCustomerId(customerId);
        p.setCustomerName(customerName);
        p.setTargetType("Invoice".equalsIgnoreCase(req.getTargetType()) ? "Invoice" : "Repair");
        p.setTargetId(req.getTargetId());
        p.setAmount(amt);
        p.setMethod(PaymentMethod.normalize(req.getMethod()));
        p.setReference(MoneyUtil.cleanText(req.getReference()));
        p.setStatus("Active");
        p.setNotes(MoneyUtil.cleanText(req.getNotes()));
        return mapper.toPaymentDto(paymentRepo.save(p));
    }

    public List<AdminBootstrapResponse.ExpenseDto> listExpenses() {
        return expenseRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toExpenseDto).toList();
    }

    public List<String> listExpenseCategories() {
        return expenseCatRepo.findAll().stream().map(ExpenseCategory::getName).toList();
    }

    public String addExpenseCategory(String name) {
        String clean = MoneyUtil.cleanText(name);
        if (clean.isEmpty()) throw new BadRequestException("Expense category name cannot be blank.");
        if (expenseCatRepo.findByNameIgnoreCase(clean).isEmpty()) {
            expenseCatRepo.save(new ExpenseCategory(clean));
        }
        return clean;
    }

    public AdminBootstrapResponse.ExpenseDto addExpense(ExpenseRequest req) {
        String desc = MoneyUtil.cleanText(req.getDescription());
        if (desc.isEmpty()) throw new BadRequestException("Expense description cannot be blank.");
        Expense exp = new Expense();
        exp.setId(sequenceService.nextPrefixedId("expense", "EXP-"));
        exp.setDate(MoneyUtil.cleanText(req.getDate()).isEmpty() ? LocalDate.now().toString() : req.getDate().trim());
        exp.setCategory(req.getCategory().trim());
        exp.setDescription(desc);
        exp.setAmount(MoneyUtil.round(req.getAmount()));
        exp.setMethod(PaymentMethod.normalize(req.getMethod()));
        exp.setReference(MoneyUtil.cleanText(req.getReference()));
        exp.setNotes(MoneyUtil.cleanText(req.getNotes()));
        return mapper.toExpenseDto(expenseRepo.save(exp));
    }

    public void deleteExpense(String id) {
        if (!expenseRepo.existsById(id)) throw new ResourceNotFoundException("Expense not found: " + id);
        expenseRepo.deleteById(id);
    }
}
