package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.entity.*;
import com.mahalaxmi.cycles.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class SeedDataService implements CommandLineRunner {

    private final AdminUserRepository adminRepo;
    private final BusinessSettingsRepository settingsRepo;
    private final CategoryRepository categoryRepo;
    private final ProductRepository productRepo;
    private final CustomerRepository customerRepo;
    private final SupplierOrderRepository orderRepo;
    private final InvoiceRepository invoiceRepo;
    private final RepairJobRepository repairRepo;
    private final PaymentRepository paymentRepo;
    private final ExpenseCategoryRepository expenseCatRepo;
    private final ExpenseRepository expenseRepo;
    private final InventoryTransactionRepository ledgerRepo;
    private final SequenceService sequenceService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;
    @Value("${app.seed.admin1-password:DemoAdmin@1}")
    private String admin1Password;
    @Value("${app.seed.admin2-password:DemoAdmin@2}")
    private String admin2Password;

    public SeedDataService(
            AdminUserRepository adminRepo,
            BusinessSettingsRepository settingsRepo,
            CategoryRepository categoryRepo,
            ProductRepository productRepo,
            CustomerRepository customerRepo,
            SupplierOrderRepository orderRepo,
            InvoiceRepository invoiceRepo,
            RepairJobRepository repairRepo,
            PaymentRepository paymentRepo,
            ExpenseCategoryRepository expenseCatRepo,
            ExpenseRepository expenseRepo,
            InventoryTransactionRepository ledgerRepo,
            SequenceService sequenceService,
            PasswordEncoder passwordEncoder) {
        this.adminRepo = adminRepo;
        this.settingsRepo = settingsRepo;
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
        this.customerRepo = customerRepo;
        this.orderRepo = orderRepo;
        this.invoiceRepo = invoiceRepo;
        this.repairRepo = repairRepo;
        this.paymentRepo = paymentRepo;
        this.expenseCatRepo = expenseCatRepo;
        this.expenseRepo = expenseRepo;
        this.ledgerRepo = ledgerRepo;
        this.sequenceService = sequenceService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) return;

        if (adminRepo.count() == 0) {
            AdminUser a1 = new AdminUser();
            a1.setId("ADM-1");
            a1.setName("Tushar Parekh");
            a1.setUsernames(List.of("9537272718", "tusharparekh222@gmail.com"));
            a1.setEmail("tusharparekh222@gmail.com");
            a1.setPasswordHash(passwordEncoder.encode(admin1Password));
            a1.setActive(true);

            AdminUser a2 = new AdminUser();
            a2.setId("ADM-2");
            a2.setName("Ashvin Parekh");
            a2.setUsernames(List.of("9998597798"));
            a2.setEmail("tusharparekh222@gmail.com");
            a2.setPasswordHash(passwordEncoder.encode(admin2Password));
            a2.setActive(true);
            adminRepo.saveAll(List.of(a1, a2));
        }

        if (settingsRepo.count() == 0) {
            settingsRepo.save(new BusinessSettings());
        }

        if (categoryRepo.count() == 0) {
            seedCategoriesAndProducts();
        }
    }

    private void seedCategoriesAndProducts() {
        Category c1 = makeCat("cat-bicycles", "Bicycles", "Kids, boys, girls, adult city & geared mountain bicycles.", 1, "bicycle", List.of(
                new Category.Subcategory("sub-kids-bike", "Kids Bicycles", true),
                new Category.Subcategory("sub-boys-bike", "Boys Bicycles", true),
                new Category.Subcategory("sub-girls-bike", "Girls Bicycles", true),
                new Category.Subcategory("sub-adult-bike", "Adult Bicycles", true),
                new Category.Subcategory("sub-mtb", "Mountain Bicycles", true),
                new Category.Subcategory("sub-gear-bike", "Gear Bicycles", true),
                new Category.Subcategory("sub-nongear-bike", "Non-Gear Bicycles", true)
        ));
        Category c2 = makeCat("cat-tricycles", "Tricycles", "Safe baby, musical & regular kids tricycles.", 2, "tricycle", List.of(
                new Category.Subcategory("sub-baby-tri", "Baby Tricycles", true),
                new Category.Subcategory("sub-kids-tri", "Kids Tricycles", true),
                new Category.Subcategory("sub-musical-tri", "Musical Tricycles", true),
                new Category.Subcategory("sub-regular-tri", "Regular Tricycles", true)
        ));
        Category c3 = makeCat("cat-stoves", "Gas Stoves", "ISI-certified 1, 2, 3 & 4 burner glass & steel stoves.", 3, "gas-glass", List.of(
                new Category.Subcategory("sub-1burner", "Single Burner", true),
                new Category.Subcategory("sub-2burner", "Double Burner", true),
                new Category.Subcategory("sub-3burner", "Three Burner", true),
                new Category.Subcategory("sub-4burner", "Four Burner", true),
                new Category.Subcategory("sub-glass-stove", "Glass Top Gas Stove", true),
                new Category.Subcategory("sub-ss-stove", "Stainless Steel Gas Stove", true)
        ));
        Category c4 = makeCat("cat-bike-acc", "Bicycle & Tricycle Accessories", "Bells, locks, stands, seats, baskets, lights, tyres & tubes.", 4, "accessory", List.of(
                new Category.Subcategory("sub-bell", "Bicycle Bell & Lights", true),
                new Category.Subcategory("sub-lock", "Bicycle Lock & Stand", true),
                new Category.Subcategory("sub-seat", "Seats, Pedals & Basket", true),
                new Category.Subcategory("sub-tyre", "Tyres & Tubes", true)
        ));
        Category c5 = makeCat("cat-gas-acc", "Gas Stove Accessories", "Suraksha gas pipes, regulators, lighters, burners & knobs.", 5, "gas-stove", List.of(
                new Category.Subcategory("sub-pipe", "Gas Pipe & Regulator", true),
                new Category.Subcategory("sub-lighter", "Gas Lighter & Stand", true),
                new Category.Subcategory("sub-burner", "Burners & Knobs", true)
        ));
        Category c6 = makeCat("cat-spares", "Spare Parts", "Genuine repair spares for bicycles, tricycles & gas stoves.", 6, "spare", List.of(
                new Category.Subcategory("sub-bike-spare", "Bicycle & Tricycle Spares", true),
                new Category.Subcategory("sub-gas-spare", "Gas Stove Spares", true)
        ));
        categoryRepo.saveAll(List.of(c1, c2, c3, c4, c5, c6));

        productRepo.saveAll(List.of(
                makeProd("PRD-1", "SKU-0001", "Hero Sprint Pro 26T MTB", "cat-bicycles", "sub-mtb", "Hero", "Sturdy steel frame 26-inch mountain bicycle with front suspension and dual V-brakes.", "Wheel: 26\" | Frame: 18\" Hi-Ten Steel", "mtb", 5400, 6100, 6850, 6, 2, "Piece", true),
                makeProd("PRD-2", "SKU-0002", "Avon Storm 21-Speed Gear Cycle", "cat-bicycles", "sub-gear-bike", "Avon", "21-speed Shimano derailleur geared bicycle with disc brakes for fitness and commuting.", "Wheel: 27.5\" | Gears: 21-Speed", "mtb", 7800, 8900, 9800, 3, 2, "Piece", true),
                makeProd("PRD-3", "SKU-0003", "BSA Champ 16T Kids Bicycle", "cat-bicycles", "sub-kids-bike", "BSA", "Bright kids bicycle with training side wheels, front basket, and full chain cover.", "Wheel: 16\" | Age: 4-7 Years", "kids-bike", 3100, 3600, 4100, 5, 2, "Piece", true),
                makeProd("PRD-4", "SKU-0004", "Atlas Goldline 22\" Roadster", "cat-bicycles", "sub-adult-bike", "Atlas", "Classic heavy-duty commuter bicycle with rear carrier, stand, and lock.", "Wheel: 22\" | Frame: Heavy Steel", "bicycle", 4200, 4750, 5250, 4, 2, "Piece", true),
                makeProd("PRD-5", "SKU-0005", "Dash Musical Baby Tricycle", "cat-tricycles", "sub-musical-tri", "Dash", "Cushioned baby tricycle with parental push handle, safety belt, and musical horn.", "Age: 1.5-4 Years | Push Handle: Yes", "tricycle", 1350, 1650, 1950, 7, 2, "Piece", true),
                makeProd("PRD-6", "SKU-0006", "Racer Regular Kids Tricycle", "cat-tricycles", "sub-regular-tri", "MahaLaxmi Select", "Durable steel-body kids tricycle with wide EVA wheels and rear storage bin.", "Age: 2-5 Years", "tricycle", 880, 1100, 1300, 2, 3, "Piece", true),
                makeProd("PRD-7", "SKU-0007", "Surya Flame 2-Burner Glass Top Stove", "cat-stoves", "sub-glass-stove", "Surya", "Toughened 6mm black glass top 2-burner gas stove with heavy brass burners.", "Burners: 2 Brass | ISI Certified", "gas-glass", 1650, 2050, 2450, 8, 3, "Piece", true),
                makeProd("PRD-8", "SKU-0008", "Prestige 3-Burner Stainless Steel Stove", "cat-stoves", "sub-3burner", "Prestige", "Rust-proof stainless steel body 3-burner manual ignition gas stove for family kitchens.", "Burners: 3 Brass | Heavy Gauge SS", "gas-stove", 2300, 2750, 3200, 4, 2, "Piece", true),
                makeProd("PRD-10", "SKU-0010", "Ralson 26x1.95 Bicycle Tyre", "cat-bike-acc", "sub-tyre", "Ralson", "Heavy-grip nylon MTB bicycle tyre suitable for 26-inch rims.", "Size: 26 x 1.95", "spare", 240, 310, 380, 14, 5, "Piece", true),
                makeProd("PRD-11", "SKU-0011", "Ralson 26\" Butyl Bicycle Tube", "cat-bike-acc", "sub-tyre", "Ralson", "Leak-resistant thick butyl bicycle tube for 26-inch MTB and city cycles.", "Size: 26\"", "spare", 95, 130, 160, 18, 6, "Piece", true),
                makeProd("PRD-14", "SKU-0014", "Suraksha Steel-Braided Gas Pipe (1.5m)", "cat-gas-acc", "sub-pipe", "Suraksha", "ISI-approved 3-layer flame-resistant & rodent-proof LPG hose pipe.", "Length: 1.5 Meter", "gas-stove", 145, 210, 260, 15, 5, "Piece", true),
                makeProd("PRD-17", "SKU-0017", "Brake Cable & Pad Combo Kit", "cat-spares", "sub-bike-spare", "Hero Spares", "Complete front/rear inner brake wire with rubber V-brake shoes.", "Includes: 2 Cables + Pads", "spare", 65, 100, 140, 2, 5, "Set", true),
                makeProd("PRD-18", "SKU-0018", "Sunflame 4-Burner Glass Top Stove", "cat-stoves", "sub-4burner", "Sunflame", "4-burner toughened glass top gas stove — ordered from supplier.", "Burners: 4 Brass", "gas-glass", 3600, 4300, 4950, 0, 2, "Piece", false)
        ));

        String today = LocalDate.now().toString();
        Customer cust1 = makeCust("CUST-0001", "Rameshbhai Patel", "9825101122", "Adalaj", today);
        Customer cust2 = makeCust("CUST-0002", "Kiranben Jadeja", "9879203344", "Gandhinagar", today);
        customerRepo.saveAll(List.of(cust1, cust2));

        expenseCatRepo.saveAll(List.of(
                new ExpenseCategory("Shop Rent"),
                new ExpenseCategory("Electricity Bill"),
                new ExpenseCategory("Transportation"),
                new ExpenseCategory("Maintenance"),
                new ExpenseCategory("Shop Supplies"),
                new ExpenseCategory("Other Expenses")
        ));

        sequenceService.initSequenceIfMissing("product", 18);
        sequenceService.initSequenceIfMissing("customer", 2);
        sequenceService.initSequenceIfMissing("invoice", 0);
        sequenceService.initSequenceIfMissing("repair", 0);
        sequenceService.initSequenceIfMissing("order", 0);
        sequenceService.initSequenceIfMissing("payment", 0);
        sequenceService.initSequenceIfMissing("expense", 0);
        sequenceService.initSequenceIfMissing("salesReturn", 0);
        sequenceService.initSequenceIfMissing("stockLedger", 0);
        sequenceService.initSequenceIfMissing("enquiry", 0);
    }

    private Category makeCat(String id, String name, String desc, int order, String art, List<Category.Subcategory> subs) {
        Category c = new Category();
        c.setId(id); c.setName(name); c.setDescription(desc); c.setOrder(order); c.setArtType(art); c.setSubcategories(subs);
        return c;
    }

    private Product makeProd(String id, String code, String name, String catId, String subId, String brand, String desc, String specs, String art, double sup, double minP, double sell, double stock, double minStock, String unit, boolean arrived) {
        Product p = new Product();
        p.setId(id); p.setCode(code); p.setName(name); p.setCategoryId(catId); p.setSubcategoryId(subId); p.setBrand(brand);
        p.setDescription(desc); p.setSpecs(specs); p.setArtType(art);
        p.setSupplierPrice(BigDecimal.valueOf(sup)); p.setMinSellingPrice(BigDecimal.valueOf(minP)); p.setSellingPrice(BigDecimal.valueOf(sell));
        p.setStock(BigDecimal.valueOf(stock)); p.setMinStock(BigDecimal.valueOf(minStock)); p.setUnit(unit); p.setArrived(arrived);
        return p;
    }

    private Customer makeCust(String id, String name, String mobile, String city, String date) {
        Customer c = new Customer();
        c.setId(id); c.setName(name); c.setMobile(mobile); c.setWhatsapp(mobile); c.setCity(city); c.setState("Gujarat"); c.setCreatedDate(date); c.setActive(true);
        return c;
    }
}
