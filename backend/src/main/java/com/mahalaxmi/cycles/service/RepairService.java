package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.RepairCreateRequest;
import com.mahalaxmi.cycles.dto.request.RepairSpareRequest;
import com.mahalaxmi.cycles.dto.request.RepairUpdateRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.enums.PaymentMethod;
import com.mahalaxmi.cycles.enums.RepairStatus;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.*;
import com.mahalaxmi.cycles.util.MoneyUtil;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class RepairService {

    private final RepairJobRepository repairRepo;
    private final PaymentRepository paymentRepo;
    private final CustomerRepository customerRepo;
    private final BusinessSettingsRepository settingsRepo;
    private final CatalogService catalogService;
    private final SequenceService sequenceService;
    private final BrevoEmailService brevoEmailService;
    private final DtoMapper mapper;

    public RepairService(
            RepairJobRepository repairRepo,
            PaymentRepository paymentRepo,
            CustomerRepository customerRepo,
            BusinessSettingsRepository settingsRepo,
            CatalogService catalogService,
            SequenceService sequenceService,
            BrevoEmailService brevoEmailService,
            DtoMapper mapper) {
        this.repairRepo = repairRepo;
        this.paymentRepo = paymentRepo;
        this.customerRepo = customerRepo;
        this.settingsRepo = settingsRepo;
        this.catalogService = catalogService;
        this.sequenceService = sequenceService;
        this.brevoEmailService = brevoEmailService;
        this.mapper = mapper;
    }

    public List<AdminBootstrapResponse.RepairJobDto> listRepairs() {
        return repairRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toRepairDto).toList();
    }

    public AdminBootstrapResponse.RepairJobDto createRepair(RepairCreateRequest req) {
        BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);
        String cname = MoneyUtil.cleanText(req.getCustomerName());
        String cmob = MoneyUtil.cleanDigits(req.getCustomerMobile());
        String complaint = MoneyUtil.cleanText(req.getComplaint());
        if (cname.isEmpty() || cmob.length() != 10 || complaint.isEmpty()) {
            throw new BadRequestException("Enter Customer Name, 10-digit Mobile Number, and Problem/Complaint.");
        }

        String repId = sequenceService.nextPrefixedId("repair", settings.getRepairPrefix());
        BigDecimal adv = MoneyUtil.safeNonNeg(req.getAdvancePaid());
        BigDecimal labour = settings.getDefaultLabourCharge() != null ? settings.getDefaultLabourCharge() : new BigDecimal("80.00");

        RepairJob job = new RepairJob();
        job.setId(repId);
        job.setCustomerId(MoneyUtil.cleanText(req.getCustomerId()).isEmpty() ? null : req.getCustomerId());
        job.setCustomerName(cname);
        job.setCustomerMobile(cmob);
        job.setProductType(req.getProductType().trim());
        job.setBrand(MoneyUtil.cleanText(req.getBrand()).isEmpty() ? "-" : req.getBrand().trim());
        job.setModel(MoneyUtil.cleanText(req.getModel()));
        job.setDescription(MoneyUtil.cleanText(req.getDescription()));
        job.setComplaint(complaint);
        job.setAccessoriesReceived(MoneyUtil.cleanText(req.getAccessoriesReceived()));
        job.setCondition(MoneyUtil.cleanText(req.getCondition()));
        job.setDateReceived(LocalDate.now().toString());
        job.setExpectedDelivery(MoneyUtil.cleanText(req.getExpectedDelivery()).isEmpty() ? LocalDate.now().toString() : req.getExpectedDelivery());
        job.setEstimatedCharges(MoneyUtil.safeNonNeg(req.getEstimatedCharges()));
        job.setLabourCharges(labour);
        job.setAdvancePaid(adv);
        job.setPaidAmount(adv);
        job.setStatus(RepairStatus.RECEIVED.getLabel());
        job.setInvoiceId(settings.getInvoicePrefix() + repId);
        job.setCustomerNotes(MoneyUtil.cleanText(req.getCustomerNotes()));
        recalc(job);

        RepairJob saved = repairRepo.save(job);
        if (adv.compareTo(BigDecimal.ZERO) > 0) {
            Payment p = new Payment();
            p.setId(sequenceService.nextPrefixedId("payment", "PAY-"));
            p.setDate(LocalDate.now().toString());
            p.setCustomerId(saved.getCustomerId());
            p.setCustomerName(saved.getCustomerName());
            p.setTargetType("Repair");
            p.setTargetId(saved.getId());
            p.setAmount(adv);
            p.setMethod(PaymentMethod.normalize(req.getAdvanceMethod()));
            p.setStatus("Active");
            p.setNotes("Optional repair advance");
            paymentRepo.save(p);
        }
        return mapper.toRepairDto(saved);
    }

    public AdminBootstrapResponse.RepairJobDto updateRepair(String id, RepairUpdateRequest req, String adminName) {
        RepairJob job = repairRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Repair job not found: " + id));
        String prevStatus = job.getStatus();
        String nextStatus = RepairStatus.fromLabel(req.getStatus()).getLabel();

        if (!"Cancelled".equals(prevStatus) && "Cancelled".equals(nextStatus)) {
            for (RepairJob.RepairSpareItem sp : job.getSpareParts()) {
                if (!sp.isCustom() && sp.getProductId() != null) {
                    catalogService.adjustStock(sp.getProductId(), sp.getQty(), "Repair Cancelled Restock", job.getId(), "Restored on repair cancellation", adminName);
                }
            }
        }

        job.setStatus(nextStatus);
        if (req.getExpectedDelivery() != null) job.setExpectedDelivery(req.getExpectedDelivery().trim());
        if (req.getDiagnosis() != null) job.setDiagnosis(req.getDiagnosis().trim());
        if (req.getWorkDetails() != null) job.setWorkDetails(req.getWorkDetails().trim());
        if (req.getRepairNotes() != null) job.setRepairNotes(req.getRepairNotes().trim());
        job.setInspectionCharges(MoneyUtil.safeNonNeg(req.getInspectionCharges()));
        job.setLabourCharges(MoneyUtil.safeNonNeg(req.getLabourCharges()));
        job.setAdditionalCharges(MoneyUtil.safeNonNeg(req.getAdditionalCharges()));
        job.setDiscount(MoneyUtil.safeNonNeg(req.getDiscount()));
        recalc(job);
        RepairJob saved = repairRepo.save(job);

        if (!prevStatus.equals(nextStatus) && ("Repair Completed".equals(nextStatus) || "Ready for Delivery".equals(nextStatus))) {
            BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);
            if (settings.isEmailNotificationsEnabled() && settings.isNotifyRepairDone() && saved.getCustomerId() != null) {
                customerRepo.findById(saved.getCustomerId()).ifPresent(c -> {
                    if (c.getEmail() != null && !c.getEmail().isBlank()) {
                        brevoEmailService.sendEmail(
                                c.getEmail(),
                                c.getName(),
                                "Your Repair Job " + saved.getId() + " is Ready — " + settings.getShopName(),
                                "<p>Hello " + c.getName() + ", your " + saved.getProductType() + " repair (" + saved.getId() + ") status is now: <strong>" + nextStatus + "</strong>. Total Bill: ₹" + saved.getTotalCost() + ", Balance Due: ₹" + saved.getBalance() + ".</p>"
                        );
                    }
                });
            }
        }
        return mapper.toRepairDto(saved);
    }

    public AdminBootstrapResponse.RepairJobDto addSpare(String id, RepairSpareRequest req, String adminName) {
        RepairJob job = repairRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Repair job not found: " + id));
        if ("Cancelled".equals(job.getStatus())) {
            throw new BadRequestException("Cannot add spare parts to a cancelled repair job.");
        }
        RepairJob.RepairSpareItem item = new RepairJob.RepairSpareItem();
        if (req.isCustom()) {
            String name = MoneyUtil.cleanText(req.getName());
            if (name.isEmpty()) throw new BadRequestException("Custom part name is required.");
            item.setProductId(null);
            item.setCode("CUSTOM");
            item.setName(name);
            item.setQty(req.getQty());
            item.setUnitPrice(MoneyUtil.safeNonNeg(req.getUnitPrice()));
            item.setCustom(true);
        } else {
            if (req.getProductId() == null || req.getProductId().isBlank()) {
                throw new BadRequestException("Product ID is required for inventory spare parts.");
            }
            Product prod = catalogService.adjustStock(req.getProductId(), req.getQty().negate(), "Repair Consumption", job.getId(), "Spare used in " + job.getId(), adminName);
            item.setProductId(prod.getId());
            item.setCode(prod.getCode());
            item.setName(prod.getName());
            item.setQty(req.getQty());
            item.setUnitPrice(prod.getSellingPrice());
            item.setCustom(false);
        }
        job.getSpareParts().add(item);
        recalc(job);
        return mapper.toRepairDto(repairRepo.save(job));
    }

    public AdminBootstrapResponse.RepairJobDto removeSpare(String id, int index, String adminName) {
        RepairJob job = repairRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Repair job not found: " + id));
        if (index < 0 || index >= job.getSpareParts().size()) {
            throw new BadRequestException("Invalid spare part index.");
        }
        RepairJob.RepairSpareItem removed = job.getSpareParts().remove(index);
        if (!removed.isCustom() && removed.getProductId() != null) {
            catalogService.adjustStock(removed.getProductId(), removed.getQty(), "Repair Part Reversal", job.getId(), "Removed from repair", adminName);
        }
        recalc(job);
        return mapper.toRepairDto(repairRepo.save(job));
    }

    public static void recalc(RepairJob r) {
        if ("Cancelled".equals(r.getStatus())) {
            r.setTotalCost(BigDecimal.ZERO);
            r.setBalance(BigDecimal.ZERO);
            return;
        }
        BigDecimal partsTotal = r.getSpareParts().stream()
                .map(sp -> sp.getQty().multiply(sp.getUnitPrice()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal total = MoneyUtil.safeNonNeg(
                partsTotal.add(r.getInspectionCharges()).add(r.getLabourCharges()).add(r.getAdditionalCharges()).subtract(r.getDiscount())
        );
        r.setTotalCost(total);
        r.setBalance(MoneyUtil.safeNonNeg(total.subtract(r.getPaidAmount())));
    }
}
