-- ============================================================
-- PharmaCare AI - Database Schema & Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS pharmacare_ai;
USE pharmacare_ai;

-- ── Users Table (Phase 1) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed default users (password = Password123!)
INSERT INTO users (first_name, last_name, email, phone, password, role, status)
SELECT 'System', 'Admin', 'admin@pharmacare.com', '+1234567890',
       '$2a$10$T8M2VwT951k5VjA83s3s2uC.v6oXjP17u/BvE8rXmFzM9eXqS5x.y', 'ADMIN', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@pharmacare.com');

INSERT INTO users (first_name, last_name, email, phone, password, role, status)
SELECT 'Store', 'Manager', 'manager@pharmacare.com', '+1234567891',
       '$2a$10$T8M2VwT951k5VjA83s3s2uC.v6oXjP17u/BvE8rXmFzM9eXqS5x.y', 'MANAGER', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'manager@pharmacare.com');

INSERT INTO users (first_name, last_name, email, phone, password, role, status)
SELECT 'Jane', 'Doe', 'user@pharmacare.com', '+1234567892',
       '$2a$10$T8M2VwT951k5VjA83s3s2uC.v6oXjP17u/BvE8rXmFzM9eXqS5x.y', 'USER', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'user@pharmacare.com');

-- ── Categories Table (Phase 2) ───────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed categories
INSERT INTO categories (name, description, status)
SELECT 'Antibiotics', 'Medicines used to treat bacterial infections.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Antibiotics');

INSERT INTO categories (name, description, status)
SELECT 'Pain Relief', 'Analgesics and anti-inflammatory medications for pain management.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Pain Relief');

INSERT INTO categories (name, description, status)
SELECT 'Vitamins & Supplements', 'Dietary supplements to support overall health and immunity.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Vitamins & Supplements');

INSERT INTO categories (name, description, status)
SELECT 'Antidiabetics', 'Medicines used to manage blood sugar levels in diabetic patients.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Antidiabetics');

INSERT INTO categories (name, description, status)
SELECT 'Cardiovascular', 'Medications for heart conditions and blood pressure management.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Cardiovascular');

INSERT INTO categories (name, description, status)
SELECT 'Dermatology', 'Creams, ointments, and treatments for skin conditions.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Dermatology');

INSERT INTO categories (name, description, status)
SELECT 'Respiratory', 'Medicines for asthma, bronchitis, and respiratory conditions.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Respiratory');

INSERT INTO categories (name, description, status)
SELECT 'Gastrointestinal', 'Treatments for digestive disorders and stomach conditions.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Gastrointestinal');

-- ── Medicines Table (Phase 2) ────────────────────────────────
CREATE TABLE IF NOT EXISTS medicines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(200) NOT NULL,
    generic_name VARCHAR(200),
    description TEXT,
    manufacturer VARCHAR(200) NOT NULL,
    category_id BIGINT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(5, 2) DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    dosage VARCHAR(100),
    expiry_date DATE,
    prescription_required BOOLEAN NOT NULL DEFAULT FALSE,
    image_url VARCHAR(500),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Seed sample medicines
INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Amoxil 500mg', 'Amoxicillin', 'Broad-spectrum antibiotic used to treat various bacterial infections including respiratory tract, urinary tract, and skin infections.', 'GlaxoSmithKline', (SELECT id FROM categories WHERE name='Antibiotics'), 12.99, 5.00, 150, '500mg capsule - 3 times daily', '2026-12-31', TRUE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Amoxil 500mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Paracetamol 500mg', 'Acetaminophen', 'Common over-the-counter analgesic and antipyretic for mild-to-moderate pain and fever reduction.', 'Johnson & Johnson', (SELECT id FROM categories WHERE name='Pain Relief'), 4.99, 0.00, 500, '500mg tablet - every 4-6 hours as needed', '2027-06-30', FALSE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Paracetamol 500mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Vitamin C 1000mg', 'Ascorbic Acid', 'High-potency vitamin C supplement for immune support, antioxidant protection, and collagen synthesis.', 'Nature''s Best', (SELECT id FROM categories WHERE name='Vitamins & Supplements'), 8.49, 10.00, 300, '1000mg tablet - once daily', '2027-03-31', FALSE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Vitamin C 1000mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Metformin 500mg', 'Metformin HCl', 'First-line oral medication for type 2 diabetes management. Helps control blood sugar levels effectively.', 'Sun Pharma', (SELECT id FROM categories WHERE name='Antidiabetics'), 6.99, 0.00, 200, '500mg tablet - twice daily with meals', '2026-09-30', TRUE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Metformin 500mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Amlodipine 5mg', 'Amlodipine Besylate', 'Calcium channel blocker for treating high blood pressure and coronary artery disease.', 'Pfizer', (SELECT id FROM categories WHERE name='Cardiovascular'), 9.99, 0.00, 180, '5mg tablet - once daily', '2027-01-31', TRUE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Amlodipine 5mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Ibuprofen 400mg', 'Ibuprofen', 'Non-steroidal anti-inflammatory drug (NSAID) for pain, fever, and inflammation relief.', 'Reckitt', (SELECT id FROM categories WHERE name='Pain Relief'), 5.49, 0.00, 400, '400mg tablet - every 6-8 hours with food', '2026-11-30', FALSE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Ibuprofen 400mg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Salbutamol Inhaler 100mcg', 'Albuterol', 'Short-acting bronchodilator for relief of bronchospasm in asthma and COPD.', 'AstraZeneca', (SELECT id FROM categories WHERE name='Respiratory'), 14.99, 0.00, 120, '100mcg - 1-2 puffs as needed', '2026-08-31', TRUE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Salbutamol Inhaler 100mcg');

INSERT INTO medicines (medicine_name, generic_name, description, manufacturer, category_id, price, discount, stock, dosage, expiry_date, prescription_required, status)
SELECT 'Omeprazole 20mg', 'Omeprazole', 'Proton pump inhibitor for treating acid reflux, GERD, stomach ulcers, and Helicobacter pylori.', 'AstraZeneca', (SELECT id FROM categories WHERE name='Gastrointestinal'), 7.99, 15.00, 250, '20mg capsule - once daily before meals', '2027-02-28', FALSE, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE medicine_name = 'Omeprazole 20mg');

-- ── Carts Table (Phase 3) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ── Cart Items Table (Phase 3) ───────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id BIGINT NOT NULL,
    medicine_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (cart_id) REFERENCES carts(id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- ── Wishlists Table (Phase 3) ────────────────────────────────
CREATE TABLE IF NOT EXISTS wishlists (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    medicine_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- ── Orders Table (Phase 3) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(10, 2) DEFAULT 0.00,
    delivery_charge DECIMAL(10, 2) NOT NULL,
    final_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    order_status VARCHAR(50) NOT NULL,
    shipping_address TEXT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ── Order Items Table (Phase 3) ──────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    medicine_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- ── Prescriptions Table (Phase 4) ─────────────────────────────
CREATE TABLE IF NOT EXISTS prescriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    order_id BIGINT UNIQUE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    remarks TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP NULL,
    verified_by BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- ── Phase 5: Add min_stock to medicines ───────────────────────
ALTER TABLE medicines ADD COLUMN IF NOT EXISTS min_stock INT NOT NULL DEFAULT 10;

-- ── Notifications Table (Phase 5) ─────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ── Audit Logs Table (Phase 5) ────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    module VARCHAR(100) NOT NULL,
    description TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ══════════════════════════════════════════════════════════════
-- Phase 6: Customer Experience Module
-- ══════════════════════════════════════════════════════════════

-- ── Reviews Table (Phase 6) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    medicine_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(200),
    review TEXT,
    verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id),
    UNIQUE KEY unique_user_medicine_review (user_id, medicine_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_medicine ON reviews(medicine_id);

-- ── Coupons Table (Phase 6) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    coupon_code VARCHAR(30) NOT NULL UNIQUE,
    description VARCHAR(300),
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    minimum_order_amount DECIMAL(10,2) DEFAULT 0.00,
    maximum_discount DECIMAL(10,2) NULL,
    start_date TIMESTAMP NULL,
    expiry_date TIMESTAMP NULL,
    usage_limit INT NULL,
    used_count INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed sample coupons
INSERT INTO coupons (coupon_code, description, discount_type, discount_value, minimum_order_amount, maximum_discount, expiry_date, usage_limit, status)
SELECT 'WELCOME10', 'Welcome discount - 10% off on your first order', 'PERCENTAGE', 10.00, 50.00, 100.00, '2027-12-31 23:59:59', 1000, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM coupons WHERE coupon_code = 'WELCOME10');

INSERT INTO coupons (coupon_code, description, discount_type, discount_value, minimum_order_amount, maximum_discount, expiry_date, usage_limit, status)
SELECT 'SAVE50', 'Flat ₹50 off on orders above ₹300', 'FLAT', 50.00, 300.00, NULL, '2027-12-31 23:59:59', 500, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM coupons WHERE coupon_code = 'SAVE50');

INSERT INTO coupons (coupon_code, description, discount_type, discount_value, minimum_order_amount, maximum_discount, expiry_date, usage_limit, status)
SELECT 'HEALTH20', 'Health special - 20% off capped at ₹200', 'PERCENTAGE', 20.00, 100.00, 200.00, '2027-06-30 23:59:59', 200, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM coupons WHERE coupon_code = 'HEALTH20');

-- ── Offers Table (Phase 6) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS offers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    discount_percentage DECIMAL(5,2),
    banner_image VARCHAR(500),
    start_date TIMESTAMP NULL,
    end_date TIMESTAMP NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed sample offers
INSERT INTO offers (title, description, discount_percentage, status, end_date)
SELECT 'Monsoon Health Sale', 'Up to 20% off on all vitamins and supplements this monsoon season!', 20.00, 'ACTIVE', '2027-09-30 23:59:59'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE title = 'Monsoon Health Sale');

INSERT INTO offers (title, description, discount_percentage, status, end_date)
SELECT 'Diabetes Care Week', 'Special discounts on all antidiabetic medicines. Manage your health affordably.', 15.00, 'ACTIVE', '2027-08-15 23:59:59'
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE title = 'Diabetes Care Week');

-- ── Addresses Table (Phase 6) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    house_number VARCHAR(50),
    street VARCHAR(200) NOT NULL,
    landmark VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    postal_code VARCHAR(10) NOT NULL,
    address_type VARCHAR(20) NOT NULL DEFAULT 'HOME',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);

-- ── Search History Table (Phase 6) ────────────────────────────
CREATE TABLE IF NOT EXISTS search_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    keyword VARCHAR(200) NOT NULL,
    searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_search_history_user ON search_history(user_id);

-- ── Recently Viewed Table (Phase 6) ────────────────────────────
CREATE TABLE IF NOT EXISTS recently_viewed (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    medicine_id BIGINT NOT NULL,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

CREATE INDEX IF NOT EXISTS idx_recently_viewed_user ON recently_viewed(user_id);

-- ══════════════════════════════════════════════════════════════
-- Phase 7: AI Pharmacy Assistant Module
-- ══════════════════════════════════════════════════════════════

-- ── Conversations Table (Phase 7) ──────────────────────────────
CREATE TABLE IF NOT EXISTS conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);

-- ── Messages Table (Phase 7) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    sender VARCHAR(20) NOT NULL, -- USER | AI
    content LONGTEXT NOT NULL,
    rating VARCHAR(20) NOT NULL DEFAULT 'NONE', -- NONE | LIKE | DISLIKE
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

-- ── AI Settings Table (Phase 7) ───────────────────────────────
CREATE TABLE IF NOT EXISTS ai_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    theme VARCHAR(20) NOT NULL DEFAULT 'dark',
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    voice VARCHAR(20) NOT NULL DEFAULT 'female',
    clear_history_on_exit BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);


