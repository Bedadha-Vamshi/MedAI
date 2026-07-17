package com.pharmacare.ai.config;

import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final MedicineRepository medicineRepository;
    private final CouponRepository couponRepository;
    private final OfferRepository offerRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping seeder.");
            return;
        }

        log.info("Seeding default database records for PharmaCare AI...");

        // 1. Seed Users
        User admin = User.builder()
                .firstName("System")
                .lastName("Admin")
                .email("admin@pharmacare.com")
                .phone("+1234567890")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .status("ACTIVE")
                .build();

        User manager = User.builder()
                .firstName("Store")
                .lastName("Manager")
                .email("manager@pharmacare.com")
                .phone("+1234567891")
                .password(passwordEncoder.encode("Manager@123"))
                .role(Role.MANAGER)
                .status("ACTIVE")
                .build();

        User user = User.builder()
                .firstName("Jane")
                .lastName("Doe")
                .email("user@pharmacare.com")
                .phone("+1234567892")
                .password(passwordEncoder.encode("User@123"))
                .role(Role.USER)
                .status("ACTIVE")
                .build();

        userRepository.save(admin);
        userRepository.save(manager);
        userRepository.save(user);

        // 2. Seed Categories
        Category antibiotics = Category.builder().name("Antibiotics").description("Medicines used to treat bacterial infections.").status("ACTIVE").build();
        Category painRelief = Category.builder().name("Pain Relief").description("Analgesics and anti-inflammatory medications for pain management.").status("ACTIVE").build();
        Category vitamins = Category.builder().name("Vitamins & Supplements").description("Dietary supplements to support overall health and immunity.").status("ACTIVE").build();
        Category antidiabetics = Category.builder().name("Antidiabetics").description("Medicines used to manage blood sugar levels in diabetic patients.").status("ACTIVE").build();
        Category cardiovascular = Category.builder().name("Cardiovascular").description("Medications for heart conditions and blood pressure management.").status("ACTIVE").build();
        Category dermatology = Category.builder().name("Dermatology").description("Creams, ointments, and treatments for skin conditions.").status("ACTIVE").build();
        Category respiratory = Category.builder().name("Respiratory").description("Medicines for asthma, bronchitis, and respiratory conditions.").status("ACTIVE").build();
        Category gastrointestinal = Category.builder().name("Gastrointestinal").description("Treatments for digestive disorders and stomach conditions.").status("ACTIVE").build();

        categoryRepository.save(antibiotics);
        categoryRepository.save(painRelief);
        categoryRepository.save(vitamins);
        categoryRepository.save(antidiabetics);
        categoryRepository.save(cardiovascular);
        categoryRepository.save(dermatology);
        categoryRepository.save(respiratory);
        categoryRepository.save(gastrointestinal);

        // 3. Seed Medicines
        Medicine m1 = Medicine.builder()
                .medicineName("Amoxil 500mg")
                .genericName("Amoxicillin")
                .description("Broad-spectrum antibiotic used to treat various bacterial infections including respiratory tract, urinary tract, and skin infections.")
                .manufacturer("GlaxoSmithKline")
                .category(antibiotics)
                .price(BigDecimal.valueOf(12.99))
                .discount(BigDecimal.valueOf(5.00))
                .stock(150)
                .dosage("500mg capsule - 3 times daily")
                .expiryDate(LocalDate.of(2026, 12, 31))
                .prescriptionRequired(true)
                .imageUrl("https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m2 = Medicine.builder()
                .medicineName("Paracetamol 500mg")
                .genericName("Acetaminophen")
                .description("Common over-the-counter analgesic and antipyretic for mild-to-moderate pain and fever reduction.")
                .manufacturer("Johnson & Johnson")
                .category(painRelief)
                .price(BigDecimal.valueOf(4.99))
                .discount(BigDecimal.ZERO)
                .stock(500)
                .dosage("500mg tablet - every 4-6 hours as needed")
                .expiryDate(LocalDate.of(2027, 6, 30))
                .prescriptionRequired(false)
                .imageUrl("https://images.pexels.com/photos/208512/pexels-photo-208512.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m3 = Medicine.builder()
                .medicineName("Vitamin C 1000mg")
                .genericName("Ascorbic Acid")
                .description("High-potency vitamin C supplement for immune support, antioxidant protection, and collagen synthesis.")
                .manufacturer("Nature's Best")
                .category(vitamins)
                .price(BigDecimal.valueOf(8.49))
                .discount(BigDecimal.valueOf(10.00))
                .stock(300)
                .dosage("1000mg tablet - once daily")
                .expiryDate(LocalDate.of(2027, 3, 31))
                .prescriptionRequired(false)
                .imageUrl("https://images.pexels.com/photos/1640770/pexels-photo-1640770.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m4 = Medicine.builder()
                .medicineName("Metformin 500mg")
                .genericName("Metformin HCl")
                .description("First-line oral medication for type 2 diabetes management. Helps control blood sugar levels effectively.")
                .manufacturer("Sun Pharma")
                .category(antidiabetics)
                .price(BigDecimal.valueOf(6.99))
                .discount(BigDecimal.ZERO)
                .stock(200)
                .dosage("500mg tablet - twice daily with meals")
                .expiryDate(LocalDate.of(2026, 9, 30))
                .prescriptionRequired(true)
                .imageUrl("https://images.pexels.com/photos/3786157/pexels-photo-3786157.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m5 = Medicine.builder()
                .medicineName("Amlodipine 5mg")
                .genericName("Amlodipine Besylate")
                .description("Calcium channel blocker for treating high blood pressure and coronary artery disease.")
                .manufacturer("Pfizer")
                .category(cardiovascular)
                .price(BigDecimal.valueOf(9.99))
                .discount(BigDecimal.ZERO)
                .stock(180)
                .dosage("5mg tablet - once daily")
                .expiryDate(LocalDate.of(2027, 1, 31))
                .prescriptionRequired(true)
                .imageUrl("https://images.pexels.com/photos/1006960/pexels-photo-1006960.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m6 = Medicine.builder()
                .medicineName("Ibuprofen 400mg")
                .genericName("Ibuprofen")
                .description("Non-steroidal anti-inflammatory drug (NSAID) for pain, fever, and inflammation relief.")
                .manufacturer("Reckitt")
                .category(painRelief)
                .price(BigDecimal.valueOf(5.49))
                .discount(BigDecimal.ZERO)
                .stock(400)
                .dosage("400mg tablet - every 6-8 hours with food")
                .expiryDate(LocalDate.of(2026, 11, 30))
                .prescriptionRequired(false)
                .imageUrl("https://images.pexels.com/photos/139398/thermometer-headache-pain-pills-139398.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m7 = Medicine.builder()
                .medicineName("Salbutamol Inhaler 100mcg")
                .genericName("Albuterol")
                .description("Short-acting bronchodilator for relief of bronchospasm in asthma and COPD.")
                .manufacturer("AstraZeneca")
                .category(respiratory)
                .price(BigDecimal.valueOf(14.99))
                .discount(BigDecimal.ZERO)
                .stock(120)
                .dosage("100mcg - 1-2 puffs as needed")
                .expiryDate(LocalDate.of(2026, 8, 31))
                .prescriptionRequired(true)
                .imageUrl("https://images.pexels.com/photos/3938022/pexels-photo-3938022.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        Medicine m8 = Medicine.builder()
                .medicineName("Omeprazole 20mg")
                .genericName("Omeprazole")
                .description("Proton pump inhibitor for treating acid reflux, GERD, stomach ulcers, and Helicobacter pylori.")
                .manufacturer("AstraZeneca")
                .category(gastrointestinal)
                .price(BigDecimal.valueOf(7.99))
                .discount(BigDecimal.valueOf(15.00))
                .stock(250)
                .dosage("20mg capsule - once daily before meals")
                .expiryDate(LocalDate.of(2027, 2, 28))
                .prescriptionRequired(false)
                .imageUrl("https://images.pexels.com/photos/5699514/pexels-photo-5699514.jpeg?auto=compress&cs=tinysrgb&w=600")
                .status("ACTIVE")
                .build();

        medicineRepository.save(m1);
        medicineRepository.save(m2);
        medicineRepository.save(m3);
        medicineRepository.save(m4);
        medicineRepository.save(m5);
        medicineRepository.save(m6);
        medicineRepository.save(m7);
        medicineRepository.save(m8);

        // 4. Seed Coupons
        Coupon c1 = Coupon.builder()
                .couponCode("WELCOME10")
                .description("Welcome discount - 10% off on your first order")
                .discountType("PERCENTAGE")
                .discountValue(BigDecimal.valueOf(10.00))
                .minimumOrderAmount(BigDecimal.valueOf(50.00))
                .maximumDiscount(BigDecimal.valueOf(100.00))
                .expiryDate(LocalDateTime.now().plusYears(1))
                .usageLimit(1000)
                .status("ACTIVE")
                .build();

        Coupon c2 = Coupon.builder()
                .couponCode("SAVE50")
                .description("Flat ₹50 off on orders above ₹300")
                .discountType("FLAT")
                .discountValue(BigDecimal.valueOf(50.00))
                .minimumOrderAmount(BigDecimal.valueOf(300.00))
                .expiryDate(LocalDateTime.now().plusYears(1))
                .usageLimit(500)
                .status("ACTIVE")
                .build();

        Coupon c3 = Coupon.builder()
                .couponCode("HEALTH20")
                .description("Health special - 20% off capped at ₹200")
                .discountType("PERCENTAGE")
                .discountValue(BigDecimal.valueOf(20.00))
                .minimumOrderAmount(BigDecimal.valueOf(100.00))
                .maximumDiscount(BigDecimal.valueOf(200.00))
                .expiryDate(LocalDateTime.now().plusMonths(6))
                .usageLimit(200)
                .status("ACTIVE")
                .build();

        couponRepository.save(c1);
        couponRepository.save(c2);
        couponRepository.save(c3);

        // 5. Seed Offers
        Offer o1 = Offer.builder()
                .title("Monsoon Health Sale")
                .description("Up to 20% off on all vitamins and supplements this monsoon season!")
                .discountPercentage(BigDecimal.valueOf(20.00))
                .endDate(LocalDateTime.now().plusMonths(3))
                .status("ACTIVE")
                .build();

        Offer o2 = Offer.builder()
                .title("Diabetes Care Week")
                .description("Special discounts on all antidiabetic medicines. Manage your health affordably.")
                .discountPercentage(BigDecimal.valueOf(15.00))
                .endDate(LocalDateTime.now().plusMonths(1))
                .status("ACTIVE")
                .build();

        offerRepository.save(o1);
        offerRepository.save(o2);

        log.info("Database seeding successfully completed!");
    }
}
