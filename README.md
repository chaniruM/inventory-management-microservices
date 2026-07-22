# E-Commerce Inventory & Order Management System

![Dashboard Demo](https://placehold.co/800x400/0f172a/f8fafc?text=Enterprise+Inventory+Dashboard)

This project is a modern, full-stack application that mimics a real enterprise architecture using the **Backend-for-Frontend (BFF)** pattern. It demonstrates how to effectively split responsibilities across different microservices, manage complex frontend state, and interact with relational databases.

## 🏗 Architecture

The system is broken down into three distinct services:

1. **Core Backend (Java + Spring Boot)**:
   - Handles the heavy lifting and business logic.
   - Manages database transactions for inventory (Products, Categories) and Orders.
   - Built with Spring Web and Spring Data JPA.
   - Currently uses H2 in-memory DB for easy setup (can easily be swapped to PostgreSQL).

2. **BFF / API Gateway (Node.js + Express + TypeScript)**:
   - Sits between the frontend and the Spring Boot backend.
   - Implements the Backend-for-Frontend pattern to aggregate data, handle rate limiting, and format responses specifically for the UI.
   - Proxies requests to the Core Backend seamlessly.

3. **Frontend Admin (React + Vite + TypeScript)**:
   - A modern, high-performance admin dashboard for staff.
   - Features a premium glassmorphism UI built from scratch using raw CSS.
   - Connects only to the BFF Gateway to retrieve and mutate data.

---

## 🚀 How to Run Locally

You will need **Java 17+** and **Node.js 18+** installed on your machine.

### 1. Start the Core Backend (Spring Boot)
This runs on **port 8080**.
```bash
cd core-backend
./mvnw spring-boot:run
```

### 2. Start the BFF API Gateway (Node.js)
This runs on **port 3000** and proxies requests to `http://localhost:8080`.
```bash
cd bff-gateway
npm install
npm run dev
```

### 3. Start the Frontend Admin (React + Vite)
This runs on **port 5173** and proxies API calls to `http://localhost:3000`.
```bash
cd frontend-admin
npm install
npm run dev
```

---

## 🛠 Features & Interactive UI

When you first start the application, the H2 in-memory database will be empty. 
Previously, this required `curl` to seed data. Now, the dashboard is fully interactive!

### 1. Category Management
- Create new categories (e.g., "Accessories", "Gaming") directly from the **Category Management** section in the React UI.
- Categories are fetched dynamically from the Java backend.

### 2. Dynamic Product Creation
- Click **+ Add Product** to reveal an inline form.
- The form includes a `<select>` dropdown populated with the live categories you created.
- Automatically handles POST requests through the BFF to the core backend.

### 3. Inventory Operations (Simulating Sales)
- Every product row features a **"Sell 1 Unit"** button.
- Clicking it fires a `PUT /api/inventory/products/{id}/sell` request.
- The UI instantly re-fetches the catalog, recalculates the **Total Inventory Value**, and updates the colored stock badges (In Stock -> Low Stock -> Out of Stock) in real-time.

---

## 💡 Why This Architecture?

Having a Node API act as a gateway to a Java backend is an extremely common pattern in enterprise environments. It allows the Frontend teams to iterate rapidly on the Node layer (aggregating data, trimming payloads, or mock-testing) without needing to touch the heavily tested, strict Java core services. 

This project proves an understanding of separating concerns, API routing, and full-stack integration!
