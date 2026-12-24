package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.EnquiryRequest;
import com.mahalaxmi.cycles.dto.request.SettingsRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.entity.BusinessSettings;
import com.mahalaxmi.cycles.entity.Enquiry;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.BusinessSettingsRepository;
import com.mahalaxmi.cycles.repository.EnquiryRepository;
import com.mahalaxmi.cycles.util.MoneyUtil;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class SettingsService {

    private final BusinessSettingsRepository settingsRepo;
    private final EnquiryRepository enquiryRepo;
    private final SequenceService sequenceService;
    private final BrevoEmailService brevoEmailService;
    private final DtoMapper mapper;

    public SettingsService(
            BusinessSettingsRepository settingsRepo,
            EnquiryRepository enquiryRepo,
            SequenceService sequenceService,
            BrevoEmailService brevoEmailService,
            DtoMapper mapper) {
        this.settingsRepo = settingsRepo;
        this.enquiryRepo = enquiryRepo;
        this.sequenceService = sequenceService;
        this.brevoEmailService = brevoEmailService;
        this.mapper = mapper;
    }

    public BusinessSettings getOrDefaultSettings() {
        return settingsRepo.findById("DEFAULT").orElseGet(() -> settingsRepo.save(new BusinessSettings()));
    }

    public AdminBootstrapResponse.SettingsDto updateSettings(SettingsRequest req) {
        BusinessSettings s = getOrDefaultSettings();
        s.setShopName(MoneyUtil.cleanText(req.getShopName()));
        s.setPhone(MoneyUtil.cleanDigits(req.getPhone()));
        s.setWhatsapp(MoneyUtil.cleanDigits(req.getWhatsapp()));
        s.setEmail(MoneyUtil.cleanText(req.getEmail()));
        s.setAddress(MoneyUtil.cleanText(req.getAddress()));
        String mq = MoneyUtil.cleanText(req.getMapsQuery());
        s.setMapsQuery(mq.isEmpty() ? s.getAddress() : mq);
        if (req.getHours() != null && !req.getHours().isBlank()) s.setHours(req.getHours().trim());
        s.setUpiId(MoneyUtil.cleanText(req.getUpiId()));
        if (req.getLogoUrl() != null) s.setLogoUrl(req.getLogoUrl().trim());
        s.setAllowNegativeStock(req.isAllowNegativeStock());
        if (req.getInvoicePrefix() != null && !req.getInvoicePrefix().isBlank()) s.setInvoicePrefix(req.getInvoicePrefix().trim());
        if (req.getRepairPrefix() != null && !req.getRepairPrefix().isBlank()) s.setRepairPrefix(req.getRepairPrefix().trim());
        if (req.getOrderPrefix() != null && !req.getOrderPrefix().isBlank()) s.setOrderPrefix(req.getOrderPrefix().trim());
        if (req.getCustomerPrefix() != null && !req.getCustomerPrefix().isBlank()) s.setCustomerPrefix(req.getCustomerPrefix().trim());
        if (req.getSkuPrefix() != null && !req.getSkuPrefix().isBlank()) s.setSkuPrefix(req.getSkuPrefix().trim());
        if (req.getDefaultLabourCharge() != null) s.setDefaultLabourCharge(MoneyUtil.safeNonNeg(req.getDefaultLabourCharge()));
        if (req.getDefaultInspectionCharge() != null) s.setDefaultInspectionCharge(MoneyUtil.safeNonNeg(req.getDefaultInspectionCharge()));
        if (req.getInvoiceTerms() != null) s.setInvoiceTerms(req.getInvoiceTerms().trim());
        if (req.getReturnPolicy() != null) s.setReturnPolicy(req.getReturnPolicy().trim());
        s.setNotifyLowStock(req.isNotifyLowStock());
        s.setNotifyRepairDone(req.isNotifyRepairDone());
        s.setEmailNotificationsEnabled(req.isEmailNotificationsEnabled());
        return mapper.toAdminSettings(settingsRepo.save(s));
    }

    public AdminBootstrapResponse.EnquiryDto submitEnquiry(EnquiryRequest req) {
        Enquiry eq = new Enquiry();
        eq.setId(sequenceService.nextPrefixedId("enquiry", "ENQ-"));
        eq.setDate(LocalDate.now().toString());
        eq.setName(MoneyUtil.cleanText(req.getName()));
        eq.setMobile(MoneyUtil.cleanDigits(req.getMobile()));
        eq.setEmail(MoneyUtil.cleanText(req.getEmail()));
        String topic = MoneyUtil.cleanText(req.getTopic());
        eq.setTopic(topic.isEmpty() ? "General Enquiry" : topic);
        eq.setMessage(MoneyUtil.cleanText(req.getMessage()));
        eq.setStatus("New");
        Enquiry saved = enquiryRepo.save(eq);

        BusinessSettings s = getOrDefaultSettings();
        if (s.isEmailNotificationsEnabled()) {
            brevoEmailService.sendEnquiryNotification(saved.getName(), saved.getMobile(), saved.getEmail(), saved.getTopic(), saved.getMessage());
        }
        return mapper.toEnquiryDto(saved);
    }

    public List<AdminBootstrapResponse.EnquiryDto> listEnquiries() {
        return enquiryRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toEnquiryDto).toList();
    }

    public AdminBootstrapResponse.EnquiryDto resolveEnquiry(String id) {
        Enquiry eq = enquiryRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enquiry not found: " + id));
        eq.setStatus("Resolved");
        return mapper.toEnquiryDto(enquiryRepo.save(eq));
    }

    public void deleteEnquiry(String id) {
        if (!enquiryRepo.existsById(id)) {
            throw new ResourceNotFoundException("Enquiry not found: " + id);
        }
        enquiryRepo.deleteById(id);
    }
}
