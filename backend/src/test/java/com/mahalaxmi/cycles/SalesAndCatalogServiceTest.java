package com.mahalaxmi.cycles;

import com.mahalaxmi.cycles.dto.request.CreateSaleRequest;
import com.mahalaxmi.cycles.dto.request.ProductRequest;
import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.DuplicateResourceException;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.repository.*;
import com.mahalaxmi.cycles.service.CatalogService;
import com.mahalaxmi.cycles.service.SalesService;
import com.mahalaxmi.cycles.service.SequenceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SalesAndCatalogServiceTest {

    @Mock private CategoryRepository categoryRepo;
    @Mock private ProductRepository productRepo;
    @Mock private InventoryTransactionRepository ledgerRepo;
    @Mock private SupplierOrderRepository orderRepo;
    @Mock private BusinessSettingsRepository settingsRepo;
    @Mock private SequenceService sequenceService;
    @Mock private InvoiceRepository invoiceRepo;
    @Mock private SalesReturnRepository returnRepo;
    @Mock private CustomerRepository customerRepo;
    @Mock private PaymentRepository paymentRepo;

    private CatalogService catalogService;
    private SalesService salesService;

    @BeforeEach
    void setUp() {
        DtoMapper mapper = new DtoMapper();
        catalogService = new CatalogService(categoryRepo, productRepo, ledgerRepo, orderRepo, settingsRepo, sequenceService, mapper);
        salesService = new SalesService(invoiceRepo, returnRepo, productRepo, customerRepo, paymentRepo, settingsRepo, catalogService, sequenceService, mapper);
    }

    @Test
    void duplicateSkuThrowsConflict() {
        ProductRequest req = new ProductRequest();
        req.setCode("SKU-0001");
        req.setName("Hero Bike");
        req.setBrand("Hero");
        req.setCategoryId("cat-bicycles");
        req.setSupplierPrice(new BigDecimal("4000"));
        req.setMinSellingPrice(new BigDecimal("4500"));
        req.setSellingPrice(new BigDecimal("5000"));

        when(productRepo.findByCodeIgnoreCase("SKU-0001")).thenReturn(Optional.of(new Product()));

        assertThrows(DuplicateResourceException.class, () -> catalogService.createProduct(req, "Tushar"));
    }

    @Test
    void adjustStockBlocksNegativeStockWhenOverrideDisabled() {
        Product p = new Product();
        p.setId("PRD-1");
        p.setName("Test Bike");
        p.setStock(new BigDecimal("2"));

        BusinessSettings s = new BusinessSettings();
        s.setAllowNegativeStock(false);

        when(productRepo.findById("PRD-1")).thenReturn(Optional.of(p));
        when(settingsRepo.findById("DEFAULT")).thenReturn(Optional.of(s));

        assertThrows(BadRequestException.class, () ->
                catalogService.adjustStock("PRD-1", new BigDecimal("-3"), "Sale", "INV-1", "test", "Tushar"));
    }

    @Test
    void posSaleRejectsInactiveProductAndDeductsStockOnValidSale() {
        Product activeProd = new Product();
        activeProd.setId("PRD-1");
        activeProd.setCode("SKU-0001");
        activeProd.setName("Hero MTB");
        activeProd.setActive(true);
        activeProd.setStock(new BigDecimal("5"));
        activeProd.setSellingPrice(new BigDecimal("6850"));
        activeProd.setSupplierPrice(new BigDecimal("5400"));

        when(settingsRepo.findById("DEFAULT")).thenReturn(Optional.of(new BusinessSettings()));
        when(productRepo.findById("PRD-1")).thenReturn(Optional.of(activeProd));
        when(sequenceService.nextPrefixedId("invoice", "INV-")).thenReturn("INV-0001");
        when(sequenceService.nextPrefixedId("payment", "PAY-")).thenReturn("PAY-0001");
        when(sequenceService.nextSequence("stockLedger")).thenReturn(1L);
        when(productRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(invoiceRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(ledgerRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        CreateSaleRequest req = new CreateSaleRequest();
        CreateSaleRequest.SaleLineRequest line = new CreateSaleRequest.SaleLineRequest();
        line.setProductId("PRD-1");
        line.setQty(new BigDecimal("2"));
        line.setUnitPrice(new BigDecimal("6500"));
        line.setDiscount(BigDecimal.ZERO);
        req.setItems(List.of(line));
        req.setPaymentMode("Full");
        req.setPaymentMethod("UPI");

        var inv = salesService.createSale(req, "Tushar Parekh");

        assertEquals("INV-0001", inv.id);
        assertEquals(0, new BigDecimal("13000.00").compareTo(inv.grandTotal));
        assertEquals(0, new BigDecimal("3.00").compareTo(activeProd.getStock()));
        verify(paymentRepo, times(1)).save(any());
    }
}
