package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.EnquiryRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.dto.response.PublicBootstrapResponse;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.service.CatalogService;
import com.mahalaxmi.cycles.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final CatalogService catalogService;
    private final SettingsService settingsService;
    private final DtoMapper mapper;

    public PublicController(CatalogService catalogService, SettingsService settingsService, DtoMapper mapper) {
        this.catalogService = catalogService;
        this.settingsService = settingsService;
        this.mapper = mapper;
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("status", "UP", "service", "MahaLaxmi Cycles API")));
    }

    @GetMapping("/public/bootstrap")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse>> bootstrap() {
        PublicBootstrapResponse res = new PublicBootstrapResponse();
        res.setSettings(mapper.toPublicSettings(settingsService.getOrDefaultSettings()));
        res.setCategories(catalogService.listCategories(true));
        res.setProducts(catalogService.listPublicProducts());
        return ResponseEntity.ok(ApiResponse.ok(res));
    }

    @GetMapping("/public/products")
    public ResponseEntity<ApiResponse<List<PublicBootstrapResponse.ProductPublicDto>>> products() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listPublicProducts()));
    }

    @GetMapping("/public/categories")
    public ResponseEntity<ApiResponse<List<PublicBootstrapResponse.CategoryResponse>>> categories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listCategories(true)));
    }

    @PostMapping("/public/enquiries")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.EnquiryDto>> submitEnquiry(@Valid @RequestBody EnquiryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Enquiry submitted successfully.", settingsService.submitEnquiry(req)));
    }
}
