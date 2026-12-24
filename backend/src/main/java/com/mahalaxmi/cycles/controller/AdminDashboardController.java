package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.AdminUserRepository;
import com.mahalaxmi.cycles.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    private final AdminUserRepository adminRepo;
    private final SettingsService settingsService;
    private final CatalogService catalogService;
    private final SalesService salesService;
    private final RepairService repairService;
    private final FinanceService financeService;
    private final DtoMapper mapper;

    public AdminDashboardController(
            AdminUserRepository adminRepo,
            SettingsService settingsService,
            CatalogService catalogService,
            SalesService salesService,
            RepairService repairService,
            FinanceService financeService,
            DtoMapper mapper) {
        this.adminRepo = adminRepo;
        this.settingsService = settingsService;
        this.catalogService = catalogService;
        this.salesService = salesService;
        this.repairService = repairService;
        this.financeService = financeService;
        this.mapper = mapper;
    }

    @GetMapping("/bootstrap")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse>> bootstrap() {
        AdminBootstrapResponse res = new AdminBootstrapResponse();
        res.admins = adminRepo.findAll().stream().map(mapper::toAdminSummary).toList();
        res.settings = mapper.toAdminSettings(settingsService.getOrDefaultSettings());
        res.categories = catalogService.listCategories(false);
        res.products = catalogService.listAllProducts();
        res.customers = financeService.listCustomers();
        res.supplierOrders = catalogService.listOrders();
        res.invoices = salesService.listInvoices();
        res.salesReturns = salesService.listReturns();
        res.repairs = repairService.listRepairs();
        res.payments = financeService.listPayments();
        res.expenseCategories = financeService.listExpenseCategories();
        res.expenses = financeService.listExpenses();
        res.stockLedger = catalogService.listStockLedger();
        res.enquiries = settingsService.listEnquiries();
        return ResponseEntity.ok(ApiResponse.ok(res));
    }
}
