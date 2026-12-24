package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.CustomerRequest;
import com.mahalaxmi.cycles.dto.request.ExpenseRequest;
import com.mahalaxmi.cycles.dto.request.PaymentRequest;
import com.mahalaxmi.cycles.dto.request.SettingsRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.service.FinanceService;
import com.mahalaxmi.cycles.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class FinanceController {

    private final FinanceService financeService;
    private final SettingsService settingsService;

    public FinanceController(FinanceService financeService, SettingsService settingsService) {
        this.financeService = financeService;
        this.settingsService = settingsService;
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.CustomerDto>>> listCustomers() {
        return ResponseEntity.ok(ApiResponse.ok(financeService.listCustomers()));
    }

    @PostMapping("/customers")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.CustomerDto>> createCustomer(@Valid @RequestBody CustomerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Customer registered!", financeService.createCustomer(req)));
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.CustomerDto>> updateCustomer(@PathVariable String id, @Valid @RequestBody CustomerRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Customer updated.", financeService.updateCustomer(id, req)));
    }

    @PatchMapping("/customers/{id}/toggle")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.CustomerDto>> toggleCustomer(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(financeService.toggleCustomerActive(id)));
    }

    @PatchMapping("/customers/{id}/notes")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.CustomerDto>> updateNotes(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Customer notes saved.", financeService.updateCustomerNotes(id, body.get("notes"))));
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.PaymentDto>>> listPayments() {
        return ResponseEntity.ok(ApiResponse.ok(financeService.listPayments()));
    }

    @PostMapping("/payments")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.PaymentDto>> recordPayment(@Valid @RequestBody PaymentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Payment recorded!", financeService.recordPayment(req)));
    }

    @GetMapping("/expenses")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.ExpenseDto>>> listExpenses() {
        return ResponseEntity.ok(ApiResponse.ok(financeService.listExpenses()));
    }

    @PostMapping("/expenses")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.ExpenseDto>> addExpense(@Valid @RequestBody ExpenseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Expense added.", financeService.addExpense(req)));
    }

    @DeleteMapping("/expenses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(@PathVariable String id) {
        financeService.deleteExpense(id);
        return ResponseEntity.ok(ApiResponse.ok("Expense deleted.", null));
    }

    @PostMapping("/expense-categories")
    public ResponseEntity<ApiResponse<String>> addExpenseCategory(@RequestBody Map<String, String> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(financeService.addExpenseCategory(body.get("name"))));
    }

    @GetMapping("/enquiries")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.EnquiryDto>>> listEnquiries() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.listEnquiries()));
    }

    @PatchMapping("/enquiries/{id}/resolve")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.EnquiryDto>> resolveEnquiry(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Enquiry resolved.", settingsService.resolveEnquiry(id)));
    }

    @DeleteMapping("/enquiries/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEnquiry(@PathVariable String id) {
        settingsService.deleteEnquiry(id);
        return ResponseEntity.ok(ApiResponse.ok("Enquiry deleted.", null));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SettingsDto>> updateSettings(@Valid @RequestBody SettingsRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Business settings saved!", settingsService.updateSettings(req)));
    }
}
