package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.*;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.dto.response.ProductResponse;
import com.mahalaxmi.cycles.dto.response.PublicBootstrapResponse;
import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class ProductController {

    private static final Set<String> ALLOWED_TYPES = Set.of("image/png", "image/jpeg", "image/webp");

    private final CatalogService catalogService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;
    @Value("${app.upload.public-base-url:http://localhost:8080}")
    private String publicBaseUrl;

    public ProductController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> listProducts() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listAllProducts()));
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(
            @Valid @RequestBody ProductRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product added!", catalogService.createProduct(req, admin.getName())));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(@PathVariable String id, @Valid @RequestBody ProductRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated.", catalogService.updateProduct(id, req)));
    }

    @PatchMapping("/products/{id}/toggle")
    public ResponseEntity<ApiResponse<ProductResponse>> toggleProduct(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.toggleProductActive(id)));
    }

    @PutMapping("/products/{id}/pricing")
    public ResponseEntity<ApiResponse<ProductResponse>> updatePricing(@PathVariable String id, @Valid @RequestBody PricingUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Pricing updated.", catalogService.updatePricing(id, req)));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<PublicBootstrapResponse.CategoryResponse>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listCategories(false)));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse.CategoryResponse>> createCategory(@Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Category created.", catalogService.createCategory(req)));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse.CategoryResponse>> updateCategory(@PathVariable String id, @Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated.", catalogService.updateCategory(id, req)));
    }

    @PatchMapping("/categories/{id}/reorder")
    public ResponseEntity<ApiResponse<Void>> reorderCategory(@PathVariable String id, @RequestBody Map<String, Integer> body) {
        catalogService.reorderCategory(id, body.getOrDefault("direction", 1));
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PatchMapping("/categories/{id}/toggle")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse.CategoryResponse>> toggleCategory(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.toggleCategory(id)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable String id) {
        catalogService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Category removed.", null));
    }

    @PostMapping("/categories/{id}/subcategories")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse.CategoryResponse>> addSubcategory(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(catalogService.addSubcategory(id, body.get("name"))));
    }

    @DeleteMapping("/categories/{catId}/subcategories/{subId}")
    public ResponseEntity<ApiResponse<PublicBootstrapResponse.CategoryResponse>> deleteSubcategory(
            @PathVariable String catId, @PathVariable String subId) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.deleteSubcategory(catId, subId)));
    }

    @PostMapping("/inventory/adjust")
    public ResponseEntity<ApiResponse<Void>> adjustStock(
            @Valid @RequestBody StockAdjustRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        String type = req.getDelta().signum() >= 0 ? "Stock Increase" : "Stock Reduction";
        catalogService.adjustStock(req.getProductId(), req.getDelta(), type, "MANUAL", req.getRemarks(), admin.getName());
        return ResponseEntity.ok(ApiResponse.ok("Stock adjusted.", null));
    }

    @GetMapping("/inventory/ledger")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.InventoryTxDto>>> ledger() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listStockLedger()));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.SupplierOrderDto>>> listOrders() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listOrders()));
    }

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SupplierOrderDto>> createOrder(@Valid @RequestBody SupplierOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(catalogService.createOrder(req)));
    }

    @PatchMapping("/orders/{id}/ordered")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SupplierOrderDto>> markOrdered(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.markOrderSent(id)));
    }

    @PatchMapping("/orders/{id}/receive")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SupplierOrderDto>> receiveOrder(
            @PathVariable String id,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok("Order received & stock updated.", catalogService.receiveOrder(id, admin.getName())));
    }

    @PatchMapping("/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.SupplierOrderDto>> cancelOrder(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled.", catalogService.cancelOrder(id)));
    }

    @PostMapping("/uploads")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) throw new BadRequestException("No file uploaded");
        if (file.getContentType() == null || !ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("Only PNG, JPEG, or WEBP images are allowed");
        }
        String ext = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + (ext != null && !ext.isBlank() ? "." + ext.toLowerCase() : ".png");
        Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(dir);
        Path target = dir.resolve(filename).normalize();
        if (!target.startsWith(dir)) throw new BadRequestException("Invalid file path");
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("url", publicBaseUrl + "/uploads/" + filename)));
    }
}
