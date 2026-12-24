package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.CreateSaleRequest;
import com.mahalaxmi.cycles.dto.request.SalesReturnRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.service.SalesService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class SalesController {

    private final SalesService salesService;

    public SalesController(SalesService salesService) {
        this.salesService = salesService;
    }

    @GetMapping("/sales")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.InvoiceDto>>> listInvoices() {
        return ResponseEntity.ok(ApiResponse.ok(salesService.listInvoices()));
    }

    @PostMapping("/sales")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.InvoiceDto>> createSale(
            @Valid @RequestBody CreateSaleRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Invoice generated!", salesService.createSale(req, admin.getName())));
    }

    @PatchMapping("/invoices/{id}/cancel")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.InvoiceDto>> cancelInvoice(
            @PathVariable String id,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok("Invoice cancelled & stock restored.", salesService.cancelInvoice(id, admin.getName())));
    }

    @DeleteMapping("/invoices/{id}/items/{itemIndex}")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.InvoiceDto>> removeInvoiceItem(
            @PathVariable String id,
            @PathVariable int itemIndex,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok("Item returned to stock.", salesService.removeInvoiceItemToStock(id, itemIndex, admin.getName())));
    }

    @GetMapping("/returns")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.SalesReturnDto>>> listReturns() {
        return ResponseEntity.ok(ApiResponse.ok(salesService.listReturns()));
    }

    @PostMapping("/returns")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SalesReturnDto>> createReturn(
            @Valid @RequestBody SalesReturnRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Sales return recorded.", salesService.recordSalesReturn(req, admin.getName())));
    }
}
