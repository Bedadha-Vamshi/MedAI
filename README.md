# PharmaCare AI - Enterprise Pharmaceutical Hub

PharmaCare AI is a world-class, production-ready Pharmaceutical E-Commerce and Medical SaaS platform built with **Spring Boot 3**, **React 19 / Vite**, **MySQL**, and **Nginx**. It features clinical prescription reviews, automated stock inventories, coupon engines, Stripe/Razorpay secure checkouts, and a rule-based AI Pharmacy Assistant with vocal record/speak utilities.

---

## 🏗️ Folder Structure

```
PharmaCare-AI/
├── .github/workflows/      # CI/CD pipelines
│   └── main.yml            # GitHub Actions Build & Test
├── backend/                # Spring Boot REST API Service
│   ├── src/main/java       # Source Java files
│   ├── src/main/resources  # Schema.sql and application config
│   ├── Dockerfile          # JRE 21 Alpine multi-stage builder
│   └── pom.xml             # Maven dependencies
├── frontend/               # React / Vite SPA Client
│   ├── src/components/     # UI components (Ratings, AI Widgets, Payments)
│   ├── src/pages/          # Dynamic Page views (Admin Panel, Chat)
│   ├── src/services/       # API call wrappers
│   ├── Dockerfile          # Nginx static compiler
│   └── package.json        # NPM dependencies
├── docker-compose.yml      # Multi-container orchestration config
├── backup.sh               # MySQL dump utility
└── restore.sh              # MySQL restore utility
```

---

## 📊 Architecture & Database ER Diagram

The platform utilizes a modern decoupled client-server architecture:

```mermaid
graph TD;
    Client[React SPA - Port 80/5173] -->|API Proxy / Requests| Nginx[Nginx Reverse Proxy]
    Nginx -->|Route Request| Spring[Spring Boot API - Port 8080]
    Spring -->|JPA / Queries| MySQL[(MySQL Server - Port 3306)]
```

### Database Tables (Partial schema representation)
*   `users`: Authentication credentials & roles.
*   `medicines` & `categories`: Product catalogs and dosage guidelines.
*   `carts` & `orders`: Transaction workflows.
*   `prescriptions`: Schedule Rx drugs verification system.
*   `reviews` & `coupons`: Consumer experience rating cards.
*   `conversations` & `messages`: AI Chat history logging.

---

## ⚙️ Environment Variables & Configs

Create a `.env` file in the root directory for docker-compose environment variables:

```properties
# Database Credentials
MYSQL_DATABASE=pharmacare_ai
MYSQL_ROOT_PASSWORD=password123

# Backend config overrides
SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/pharmacare_ai?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=password123
```

---

## 🚀 Installation & Local Run Guide

### Prereqs
*   Java JDK 21+
*   Node.js 20+
*   MySQL 8.0

### Run Locally (Manual)
1.  **Backend Services**:
    ```bash
    cd backend
    mvn spring-boot:run
    ```
2.  **Frontend Client**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

### Run using Docker Compose (Production ready)
Build and run all microservices in containers:
```bash
docker-compose up --build -d
```
Access the application at: **`http://localhost`**

---

## 📖 API Documentation (Swagger / OpenAPI 3)

The backend exposes fully annotated interactive Swagger documentation. When the backend is running, browse to:
👉 **`http://localhost:8080/swagger-ui/index.html`**

### Sample API Requests:
*   `POST /api/auth/login`: Register credentials and fetch JWT.
*   `POST /api/payment/create`: Initiate Stripe/Razorpay elements session.
*   `POST /api/ai/chat`: Feed query to AI Assistant.

---

## 🛡️ Security & Hardening Features
*   **JWT session validation**: Stateless tokens with automated login checks.
*   **CSRF & XSS Protection**: Structured inputs sanitization and custom header rules.
*   **Rate Limiting Interceptor**: Limits client calls to 200 req/min/IP to prevent brute-force attacks.

---

## 💾 Backup & Recovery
*   **Backing up database**:
    ```bash
    ./backup.sh
    ```
*   **Restoring database dump**:
    ```bash
    ./restore.sh ./backups/pharmacare_ai_backup_xxxx.sql
    ```

---

## 🛠️ Troubleshooting & Offline States
*   **Vite build warnings**: Minification warnings regarding Rollup chunk sizes can be adjusted inside `vite.config.js`.
*   **Offline Fallback Screen**: If network connectivity drops, a premium custom offline warning triggers automatically globally.
