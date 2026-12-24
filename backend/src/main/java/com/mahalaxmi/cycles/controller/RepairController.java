package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.RepairCreateRequest;
import com.mahalaxmi.cycles.dto.request.RepairSpareRequest;
import com.mahalaxmi.cycles.dto.request.RepairUpdateRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.service.RepairService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/repairs")
public class RepairController {

    private final RepairService repairService;

    public RepairController(RepairService repairService) {
        this.repairService = repairService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AdminBootstrapResponse.RepairJobDto>>> list() {
        return ResponseEntity.ok(ApiResponse.ok(repairService.listRepairs()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.RepairJobDto>> create(@Valid @RequestBody RepairCreateRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Repair job registered!", repairService.createRepair(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.RepairJobDto>> update(
            @PathVariable String id,
            @Valid @RequestBody RepairUpdateRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok("Repair job updated.", repairService.updateRepair(id, req, admin.getName())));
    }

    @PostMapping("/{id}/spares")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.RepairJobDto>> addSpare(
            @PathVariable String id,
            @Valid @RequestBody RepairSpareRequest req,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Spare part added.", repairService.addSpare(id, req, admin.getName())));
    }

    @DeleteMapping("/{id}/spares/{index}")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.RepairJobDto>> removeSpare(
            @PathVariable String id,
            @PathVariable int index,
            @AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok("Spare part removed.", repairService.removeSpare(id, index, admin.getName())));
    }
}
