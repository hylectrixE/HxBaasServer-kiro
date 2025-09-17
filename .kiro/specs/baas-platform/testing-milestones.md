<!--
#######################
Author: Hylectrix Energy Pvt. Ltd. ("COMPANY") CONFIDENTIAL
Email: hello@hylectrix.com
Copyright (c) 2023-2025 Hylectrix Energy Pvt. Ltd. All Rights Reserved.
Dissemination of this information or reproduction of this material is strictly forbidden
unless prior written permission is obtained from COMPANY.
Desc: BaaS Platform Testing Milestones
Created: 2025-09-15T22:04:50.128Z
Modified: 2025-09-16T10:30:00.000Z
#######################
-->

# BaaS Platform Testing Milestones

This document outlines when you can start testing the backend system during development and what functionality will be available at each milestone.

## Testing Progression Overview

```mermaid
gantt
    title BaaS Backend Testing Milestones
    dateFormat X
    axisFormat %s
    
    section Foundation
    Task 1-3 (Basic System)    :milestone, m1, 3, 0d
    
    section User Management
    Task 4 (KYC Complete)      :milestone, m2, 4, 0d
    
    section Core Business
    Task 7 (Wallet Ready)      :milestone, m3, 7, 0d
    Task 8 (Booking System)    :milestone, m4, 8, 0d
    
    section Operations
    Task 10 (Swap Complete)    :milestone, m5, 10, 0d
    Task 12 (Billing Ready)    :milestone, m6, 12, 0d
    
    section Production
    Task 16 (API Complete)     :milestone, m7, 16, 0d
```

---

## Milestone 1: Minimal Testable System (After Task 3)

### ✅ Available Features
- Express server with health endpoints
- PostgreSQL database connection
- Redis caching and session management
- JWT authentication middleware (ThingsBoard integration)
- User registration and profile management
- Basic error handling and logging

### 🧪 What You Can Test

**Health Checks:**
```bash
GET /health
GET /health/db
GET /health/redis
```

**User Registration:**
```bash
POST /api/v1/users/register
{
  "email": "test@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "9876543210"
}
```

**Authentication:**
```bash
POST /api/v1/auth/login
{
  "email": "test@example.com",
  "password": "password123"
}
```

**User Profile:**
```bash
GET /api/v1/users/{id}
PUT /api/v1/users/{id}
```

### 🔧 Testing Tools
- **Postman/Insomnia** - API endpoint testing
- **Database Client** - Verify user data persistence
- **Redis CLI** - Check session storage
- **Server Logs** - Monitor authentication flows

### 📊 Success Criteria
- [ ] Server starts without errors
- [ ] Database migrations run successfully
- [ ] User registration creates ThingsBoard customer user
- [ ] JWT tokens are validated correctly
- [ ] User data persists in database
- [ ] Health endpoints return 200 status

---

## Milestone 2: Complete User Management (After Task 4)

### ✅ Additional Features
- KYC document upload and management
- File storage service for photos
- Admin KYC verification workflow
- Document validation and status tracking

### 🧪 Additional Testing

**KYC Document Upload:**
```bash
POST /api/v1/users/{id}/kyc
Content-Type: multipart/form-data
- user_photo: file
- adhar_front: file
- adhar_back: file
- adhar_card: "123456789012"
- pan_card: "ABCDE1234F"
```

**KYC Status Management:**
```bash
GET /api/v1/users/{id}/kyc
PUT /api/v1/users/{id}/kyc (admin verification)
```

### 📊 Success Criteria
- [ ] File uploads work correctly
- [ ] KYC documents are stored securely
- [ ] Admin can verify/reject KYC
- [ ] User KYC status updates properly

---

## Milestone 3: Wallet Operations (After Task 7)

### ✅ Additional Features
- Wallet creation and balance management
- Transaction ledger with hold/capture/refund
- Idempotency handling
- Basic payment gateway integration

### 🧪 Additional Testing

**Complete User Flow:**
```bash
# 1. Register user
POST /api/v1/users/register

# 2. Check wallet (auto-created)
GET /api/v1/wallets/{userId}

# 3. Top up wallet
POST /api/v1/wallets/{userId}/topup
{
  "amount": 50000,
  "currency": "INR"
}

# 4. View transactions
GET /api/v1/wallets/{userId}/transactions
```

### 📊 Success Criteria
- [ ] Wallet created automatically on user registration
- [ ] Payment gateway integration works
- [ ] Transaction ledger maintains integrity
- [ ] Hold/capture operations are atomic

---

## Milestone 4: Booking System (After Task 8)

### ✅ Additional Features
- Vehicle registration and management
- Station and bay management
- Booking lifecycle with state machine
- Wallet integration for holds

### 🧪 Additional Testing

**End-to-End Booking Flow:**
```bash
# 1. Register vehicle
POST /api/v1/vehicles
{
  "type": "2W",
  "batteryConfig": "single",
  "plateNo": "MH12AB1234",
  "is_iot_enabled": false
}

# 2. Check station availability
GET /api/v1/stations/availability?vehicleType=2W&location=lat,lng

# 3. Create booking
POST /api/v1/bookings
{
  "vehicleId": "uuid",
  "stationId": "uuid",
  "slotStart": "2024-01-15T10:00:00Z",
  "slotEnd": "2024-01-15T11:00:00Z"
}

# 4. Extend booking
PUT /api/v1/bookings/{id}/extend

# 5. Cancel booking
DELETE /api/v1/bookings/{id}
```

### 📊 Success Criteria
- [ ] Vehicle registration creates TB assets/devices
- [ ] Booking state machine works correctly
- [ ] Wallet holds are placed and released properly
- [ ] Station compatibility validation works

---

## Milestone 5: Swap Operations (After Task 10)

### ✅ Additional Features
- QR and NFC token generation
- Swap validation and processing
- ThingsBoard RPC integration
- Swap logging and audit trail

### 🧪 Additional Testing

**Complete Swap Workflow:**
```bash
# 1. Create booking (generates QR/NFC tokens)
POST /api/v1/bookings

# 2. Validate swap (QR method)
POST /api/v1/swap/validate
{
  "stationId": "uuid",
  "qr_code": "signed-jwt-token"
}

# 3. Validate swap (NFC method)
POST /api/v1/swap/validate
{
  "stationId": "uuid",
  "nfc_uid": "NFC-1234-ABCD"
}

# 4. Check swap logs
GET /api/v1/bookings/{id}/swaps
```

### 📊 Success Criteria
- [ ] QR tokens are generated and validated correctly
- [ ] NFC validation works with vehicle UIDs
- [ ] ThingsBoard RPC commands control station bays
- [ ] Swap events are logged properly
- [ ] Billing is calculated and wallet is debited

---

## Milestone 6: Billing System (After Task 12)

### ✅ Additional Features
- Pricing engine with multiple models
- Invoice generation with GST compliance
- Payment gateway webhook handling
- Billing reconciliation

### 🧪 Additional Testing

**Billing and Invoicing:**
```bash
# 1. Complete swap (triggers billing)
POST /api/v1/swap/validate

# 2. Check invoice generation
GET /api/v1/invoices?userId={id}

# 3. Download invoice PDF
GET /api/v1/invoices/{id}/pdf

# 4. Test pricing models
POST /api/v1/billing/calculate
{
  "energyConsumed": 2.5,
  "pricingPlan": "per_kwh"
}
```

### 📊 Success Criteria
- [ ] Pricing calculations are accurate
- [ ] GST is calculated correctly
- [ ] Invoice PDFs are generated
- [ ] Payment webhooks update transaction status

---

## Milestone 7: Production Ready (After Task 16)

### ✅ Additional Features
- Complete API documentation
- Rate limiting and security hardening
- Monitoring and observability
- Comprehensive error handling

### 🧪 Production Testing

**Load Testing:**
```bash
# Use tools like Artillery or k6
artillery run load-test-config.yml
```

**Security Testing:**
```bash
# API security scan
npm audit
snyk test

# Rate limiting test
for i in {1..100}; do curl /api/v1/bookings; done
```

**Integration Testing:**
```bash
# Run full test suite
npm run test:integration
npm run test:e2e
```

### 📊 Success Criteria
- [ ] All APIs documented with OpenAPI specs
- [ ] Rate limiting prevents abuse
- [ ] Security vulnerabilities addressed
- [ ] Load tests pass performance requirements
- [ ] Monitoring dashboards show system health

---

## Quick Start Testing Commands

### After Task 3 (Minimal System)
```bash
# Start the server
npm run dev

# Test basic functionality
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","firstName":"John","lastName":"Doe","phone":"9876543210"}'
```

### After Task 8 (Booking System)
```bash
# Run integration tests
npm run test:integration

# Test complete user flow
npm run test:user-flow
```

### After Task 12 (Full System)
```bash
# Run all tests
npm test

# Start with sample data
npm run seed:dev

# Run load tests
npm run test:load
```

---

## Recommended Testing Strategy

1. **Start Early** - Begin testing after Task 3 to validate foundation
2. **Test Incrementally** - Add tests for each new feature as it's built
3. **Automate Testing** - Set up CI/CD pipeline early for continuous validation
4. **Monitor Performance** - Track response times and system metrics from the start
5. **Security First** - Test authentication and authorization at each milestone

This progressive testing approach ensures you catch issues early and maintain system quality throughout development.