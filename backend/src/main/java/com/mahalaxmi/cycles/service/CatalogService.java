package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.*;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ProductResponse;
import com.mahalaxmi.cycles.dto.response.PublicBootstrapResponse;
import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.enums.OrderStatus;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.DuplicateResourceException;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.*;
import com.mahalaxmi.cycles.util.MoneyUtil;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class CatalogService {

    private final CategoryRepository categoryRepo;
    private final ProductRepository productRepo;
    private final InventoryTransactionRepository ledgerRepo;
    private final SupplierOrderRepository orderRepo;
    private final BusinessSettingsRepository settingsRepo;
    private final SequenceService sequenceService;
    private final DtoMapper mapper;

    public CatalogService(
            CategoryRepository categoryRepo,
            ProductRepository productRepo,
            InventoryTransactionRepository ledgerRepo,
            SupplierOrderRepository orderRepo,
            BusinessSettingsRepository settingsRepo,
            SequenceService sequenceService,
            DtoMapper mapper) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
        this.ledgerRepo = ledgerRepo;
        this.orderRepo = orderRepo;
        this.settingsRepo = settingsRepo;
        this.sequenceService = sequenceService;
        this.mapper = mapper;
    }

    public List<PublicBootstrapResponse.CategoryResponse> listCategories(boolean onlyActive) {
        List<Category> cats = onlyActive ? categoryRepo.findByActiveTrueOrderByOrderAsc() : categoryRepo.findAllByOrderByOrderAsc();
        return cats.stream().map(mapper::toCategoryDto).toList();
    }

    public PublicBootstrapResponse.CategoryResponse createCategory(CategoryRequest req) {
        String name = MoneyUtil.cleanText(req.getName());
        if (name.isEmpty()) throw new BadRequestException("Category name cannot be blank");
        Category c = new Category();
        c.setId("cat-" + System.currentTimeMillis());
        c.setName(name);
        c.setDescription(MoneyUtil.cleanText(req.getDescription()));
        c.setArtType(req.getArtType() != null && !req.getArtType().isBlank() ? req.getArtType().trim() : "spare");
        c.setOrder(req.getOrder() != null ? req.getOrder() : (int) categoryRepo.count() + 1);
        c.setActive(true);
        return mapper.toCategoryDto(categoryRepo.save(c));
    }

    public PublicBootstrapResponse.CategoryResponse updateCategory(String id, CategoryRequest req) {
        Category c = categoryRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        String name = MoneyUtil.cleanText(req.getName());
        if (name.isEmpty()) throw new BadRequestException("Category name cannot be blank");
        c.setName(name);
        c.setDescription(MoneyUtil.cleanText(req.getDescription()));
        if (req.getOrder() != null && req.getOrder() > 0) c.setOrder(req.getOrder());
        return mapper.toCategoryDto(categoryRepo.save(c));
    }

    public void reorderCategory(String id, int direction) {
        List<Category> sorted = new ArrayList<>(categoryRepo.findAllByOrderByOrderAsc());
        int idx = -1;
        for (int i = 0; i < sorted.size(); i++) {
            if (sorted.get(i).getId().equals(id)) { idx = i; break; }
        }
        int swapIdx = idx + (direction < 0 ? -1 : 1);
        if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.size()) return;
        Category tmp = sorted.get(idx);
        sorted.set(idx, sorted.get(swapIdx));
        sorted.set(swapIdx, tmp);
        for (int i = 0; i < sorted.size(); i++) {
            sorted.get(i).setOrder(i + 1);
        }
        categoryRepo.saveAll(sorted);
    }

    public PublicBootstrapResponse.CategoryResponse toggleCategory(String id) {
        Category c = categoryRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        c.setActive(!c.isActive());
        return mapper.toCategoryDto(categoryRepo.save(c));
    }

    public void deleteCategory(String id) {
        long refs = productRepo.countByCategoryId(id);
        if (refs > 0) {
            throw new BadRequestException("Cannot delete category: " + refs + " products are linked to it. Reassign or hide instead.");
        }
        if (!categoryRepo.existsById(id)) throw new ResourceNotFoundException("Category not found: " + id);
        categoryRepo.deleteById(id);
    }

    public PublicBootstrapResponse.CategoryResponse addSubcategory(String catId, String subName) {
        String clean = MoneyUtil.cleanText(subName);
        if (clean.isEmpty()) throw new BadRequestException("Subcategory name cannot be blank");
        Category c = categoryRepo.findById(catId).orElseThrow(() -> new ResourceNotFoundException("Category not found: " + catId));
        c.getSubcategories().add(new Category.Subcategory("sub-" + System.currentTimeMillis(), clean, true));
        return mapper.toCategoryDto(categoryRepo.save(c));
    }

    public PublicBootstrapResponse.CategoryResponse deleteSubcategory(String catId, String subId) {
        long refs = productRepo.countBySubcategoryId(subId);
        if (refs > 0) {
            throw new BadRequestException("Cannot delete subcategory: used by " + refs + " product(s).");
        }
        Category c = categoryRepo.findById(catId).orElseThrow(() -> new ResourceNotFoundException("Category not found: " + catId));
        c.getSubcategories().removeIf(sc -> sc.getId().equals(subId));
        return mapper.toCategoryDto(categoryRepo.save(c));
    }

    public List<PublicBootstrapResponse.ProductPublicDto> listPublicProducts() {
        List<String> activeCatIds = categoryRepo.findByActiveTrueOrderByOrderAsc().stream().map(Category::getId).toList();
        return productRepo.findByActiveTrueAndArrivedTrueOrderByCreatedAtDesc().stream()
                .filter(p -> p.getStock() != null && p.getStock().compareTo(BigDecimal.ZERO) > 0)
                .filter(p -> activeCatIds.contains(p.getCategoryId()))
                .map(mapper::toPublicProduct)
                .toList();
    }

    public List<ProductResponse> listAllProducts() {
        return productRepo.findAll().stream().map(mapper::toAdminProduct).toList();
    }

    public ProductResponse createProduct(ProductRequest req, String adminName) {
        String name = MoneyUtil.cleanText(req.getName());
        String code = MoneyUtil.cleanText(req.getCode());
        String brand = MoneyUtil.cleanText(req.getBrand());
        if (name.isEmpty() || code.isEmpty() || brand.isEmpty()) {
            throw new BadRequestException("Product Name, Code/SKU, and Brand cannot be blank.");
        }
        if (productRepo.findByCodeIgnoreCase(code).isPresent()) {
            throw new DuplicateResourceException("Product code " + code + " already exists! Codes must be unique.");
        }
        validatePricingRules(req.getSupplierPrice(), req.getMinSellingPrice(), req.getSellingPrice());

        Product p = new Product();
        p.setId("PRD-" + sequenceService.nextSequence("product"));
        applyProductFields(p, req, name, code, brand);
        p.setStock(BigDecimal.ZERO);
        p.setActive(true);
        Product saved = productRepo.save(p);

        BigDecimal opening = MoneyUtil.safeNonNeg(req.getStock());
        if (opening.compareTo(BigDecimal.ZERO) > 0) {
            adjustStock(saved.getId(), opening, "Opening Stock", saved.getId(), "Initial product stock", adminName);
            saved = productRepo.findById(saved.getId()).orElse(saved);
        }
        return mapper.toAdminProduct(saved);
    }

    public ProductResponse updateProduct(String id, ProductRequest req) {
        Product p = productRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        String name = MoneyUtil.cleanText(req.getName());
        String code = MoneyUtil.cleanText(req.getCode());
        String brand = MoneyUtil.cleanText(req.getBrand());
        if (name.isEmpty() || code.isEmpty() || brand.isEmpty()) {
            throw new BadRequestException("Product Name, Code/SKU, and Brand cannot be blank.");
        }
        productRepo.findByCodeIgnoreCase(code).ifPresent(dup -> {
            if (!dup.getId().equals(id)) {
                throw new DuplicateResourceException("Product code " + code + " already exists! Codes must be unique.");
            }
        });
        validatePricingRules(req.getSupplierPrice(), req.getMinSellingPrice(), req.getSellingPrice());
        applyProductFields(p, req, name, code, brand);
        return mapper.toAdminProduct(productRepo.save(p));
    }

    public ProductResponse toggleProductActive(String id) {
        Product p = productRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        p.setActive(!p.isActive());
        return mapper.toAdminProduct(productRepo.save(p));
    }

    public ProductResponse updatePricing(String id, PricingUpdateRequest req) {
        validatePricingRules(req.getSupplierPrice(), req.getMinSellingPrice(), req.getSellingPrice());
        Product p = productRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        p.setSupplierPrice(MoneyUtil.round(req.getSupplierPrice()));
        p.setMinSellingPrice(MoneyUtil.round(req.getMinSellingPrice()));
        p.setSellingPrice(MoneyUtil.round(req.getSellingPrice()));
        return mapper.toAdminProduct(productRepo.save(p));
    }

    public Product adjustStock(String productId, BigDecimal delta, String type, String ref, String remarks, String adminName) {
        if (delta == null) throw new BadRequestException("Invalid stock quantity");
        Product prod = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
        if (delta.compareTo(BigDecimal.ZERO) == 0) return prod;

        BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);
        BigDecimal prev = prod.getStock() != null ? prod.getStock() : BigDecimal.ZERO;
        BigDecimal next = MoneyUtil.round(prev.add(delta));
        if (next.compareTo(BigDecimal.ZERO) < 0 && !settings.isAllowNegativeStock()) {
            throw new BadRequestException("Insufficient stock for " + prod.getName() + " (Available: " + prev + ")");
        }
        prod.setStock(next);
        if (next.compareTo(BigDecimal.ZERO) > 0) {
            prod.setArrived(true);
        }
        Product saved = productRepo.save(prod);

        InventoryTransaction tx = new InventoryTransaction();
        tx.setId("STK-" + sequenceService.nextSequence("stockLedger"));
        tx.setDate(LocalDate.now().toString());
        tx.setProductId(saved.getId());
        tx.setProductName(saved.getName());
        tx.setType(type);
        tx.setPrevQty(prev);
        tx.setDelta(delta);
        tx.setNewQty(next);
        tx.setRef(ref != null ? ref : "-");
        tx.setUser(adminName != null ? adminName : "Admin");
        tx.setRemarks(remarks != null ? remarks : "");
        ledgerRepo.save(tx);
        return saved;
    }

    public List<AdminBootstrapResponse.InventoryTxDto> listStockLedger() {
        return ledgerRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toInventoryTxDto).toList();
    }

    public List<AdminBootstrapResponse.SupplierOrderDto> listOrders() {
        return orderRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toOrderDto).toList();
    }

    public AdminBootstrapResponse.SupplierOrderDto createOrder(SupplierOrderRequest req) {
        BusinessSettings settings = settingsRepo.findById("DEFAULT").orElseGet(BusinessSettings::new);
        SupplierOrder ord = new SupplierOrder();
        ord.setId(sequenceService.nextPrefixedId("order", settings.getOrderPrefix()));
        ord.setSupplierName(MoneyUtil.cleanText(req.getSupplierName()));
        ord.setSupplierWhatsapp(MoneyUtil.cleanDigits(req.getSupplierWhatsapp()));
        String st = OrderStatus.Ordered.name().equalsIgnoreCase(req.getStatus()) ? OrderStatus.Ordered.name() : OrderStatus.Draft.name();
        ord.setStatus(st);
        ord.setDate(LocalDate.now().toString());
        ord.setNotes(MoneyUtil.cleanText(req.getNotes()));

        List<SupplierOrder.OrderItem> lines = new ArrayList<>();
        for (SupplierOrderRequest.OrderLine l : req.getItems()) {
            Product p = productRepo.findById(l.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + l.getProductId()));
            SupplierOrder.OrderItem oi = new SupplierOrder.OrderItem();
            oi.setProductId(p.getId());
            oi.setName(p.getName());
            oi.setQty(l.getQty());
            oi.setUnitCost(MoneyUtil.safeNonNeg(l.getUnitCost()));
            lines.add(oi);
        }
        ord.setItems(lines);
        return mapper.toOrderDto(orderRepo.save(ord));
    }

    public AdminBootstrapResponse.SupplierOrderDto markOrderSent(String id) {
        SupplierOrder ord = orderRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        if (OrderStatus.Draft.name().equals(ord.getStatus())) {
            ord.setStatus(OrderStatus.Ordered.name());
            ord = orderRepo.save(ord);
        }
        return mapper.toOrderDto(ord);
    }

    public AdminBootstrapResponse.SupplierOrderDto receiveOrder(String id, String adminName) {
        SupplierOrder ord = orderRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        if (OrderStatus.Received.name().equals(ord.getStatus()) || OrderStatus.Cancelled.name().equals(ord.getStatus())) {
            throw new BadRequestException("Order " + id + " is already " + ord.getStatus());
        }
        ord.setStatus(OrderStatus.Received.name());
        for (SupplierOrder.OrderItem it : ord.getItems()) {
            adjustStock(it.getProductId(), it.getQty(), "Purchase Received", ord.getId(), "From " + ord.getSupplierName(), adminName);
            productRepo.findById(it.getProductId()).ifPresent(p -> {
                if (it.getUnitCost() != null && it.getUnitCost().compareTo(BigDecimal.ZERO) > 0) {
                    p.setSupplierPrice(MoneyUtil.round(it.getUnitCost()));
                }
                p.setArrived(true);
                productRepo.save(p);
            });
        }
        return mapper.toOrderDto(orderRepo.save(ord));
    }

    public AdminBootstrapResponse.SupplierOrderDto cancelOrder(String id) {
        SupplierOrder ord = orderRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        if (OrderStatus.Received.name().equals(ord.getStatus())) {
            throw new BadRequestException("Cannot cancel an order that is already Received.");
        }
        ord.setStatus(OrderStatus.Cancelled.name());
        return mapper.toOrderDto(orderRepo.save(ord));
    }

    private void validatePricingRules(BigDecimal sup, BigDecimal min, BigDecimal sell) {
        if (sup.compareTo(BigDecimal.ZERO) < 0 || min.compareTo(BigDecimal.ZERO) < 0 || sell.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Prices cannot be negative.");
        }
        if (min.compareTo(sup) < 0) {
            throw new BadRequestException("Min Selling Price cannot be less than Supplier Price.");
        }
        if (sell.compareTo(min) < 0) {
            throw new BadRequestException("Listed Selling Price cannot be less than Min Selling Price.");
        }
    }

    private void applyProductFields(Product p, ProductRequest req, String name, String code, String brand) {
        p.setName(name);
        p.setCode(code);
        p.setBarcode(MoneyUtil.cleanText(req.getBarcode()));
        p.setBrand(brand);
        p.setCategoryId(req.getCategoryId());
        p.setSubcategoryId(MoneyUtil.cleanText(req.getSubcategoryId()));
        p.setDescription(MoneyUtil.cleanText(req.getDescription()));
        p.setSpecs(MoneyUtil.cleanText(req.getSpecs()));
        p.setArtType(req.getArtType() != null && !req.getArtType().isBlank() ? req.getArtType().trim() : "bicycle");
        p.setImageUrls(req.getImageUrls() != null ? req.getImageUrls() : new ArrayList<>());
        p.setSupplierPrice(MoneyUtil.round(req.getSupplierPrice()));
        p.setMinSellingPrice(MoneyUtil.round(req.getMinSellingPrice()));
        p.setSellingPrice(MoneyUtil.round(req.getSellingPrice()));
        p.setDiscount(MoneyUtil.safeNonNeg(req.getDiscount()));
        p.setMinStock(MoneyUtil.safeNonNeg(req.getMinStock()));
        p.setUnit(req.getUnit() != null && !req.getUnit().isBlank() ? req.getUnit().trim() : "Piece");
        p.setArrived(req.isArrived());
        p.setNotes(MoneyUtil.cleanText(req.getNotes()));
    }
}
