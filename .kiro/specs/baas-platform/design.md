<!--
#######################
Author: Hylectrix Energy Pvt. Ltd. ("COMPANY") CONFIDENTIAL
Email: hello@hylectrix.com
Copyright (c) 2023-2025 Hylectrix Energy Pvt. Ltd. All Rights Reserved.
Dissemination of this information or reproduction of this material is strictly forbidden
unless prior written permission is obtained from COMPANY.
Desc: BaaS Platform Design Document
Created:
Modified:
#######################
-->

# BaaS Platform Design Document

## Overview

The Battery-as-a-Service (BaaS) Platform is a comprehensive IoT-enabled system that provides battery swapping services for electric vehicles. The architecture follows a microservices approach with clear separation of concerns between ThingsBoard CE (IoT backbone) and the BAAS backend (business logic layer).

The system is designed to handle high-volume operations with robust security, scalability, and compliance features. It supports both current non-IoT vehicles and future IoT-enabled vehicles, providing a flexible foundation for growth.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Mobile Apps"
        MA[Flutter Mobile App]
        WA[Web Admin Dashboard]
    end
    
    subgraph "API Gateway & Load Balancer"
        LB[Load Balancer/API Gateway]
    end
    
    subgraph "BAAS Backend Services"
        AUTH[Auth Service]
        USER[User Service]
        VEHICLE[Vehicle Service]
        BOOKING[Booking Service]
        WALLET[Wallet Service]
        BILLING[Billing Service]
        NOTIFICATION[Notification Service]
        ADMIN[Admin Service]
    end
    
    subgraph "ThingsBoard CE"
        TB[ThingsBoard Server]
        RULE[Rule Engine]
        DASH[Dashboards]
    end
    
    subgraph "External Services"
        PG[Payment Gateways]
        FCM[Firebase FCM]
        SMS[SMS Provider]
        SMTP[SMTP Server]
    end
    
    subgraph "Data Layer"
        BAASDB[(BAAS Database)]
        TBDB[(ThingsBoard DB)]
        REDIS[(Redis Cache)]
        TSDB[(Time Series DB)]
    end
    
    subgraph "IoT Infrastructure"
        STATION[Battery Stations]
        EDGE[ThingsBoard Edge]
        BATTERY[Smart Batteries]
    end
    
    MA --> LB
    WA --> LB
    LB --> AUTH
    LB --> USER
    LB --> VEHICLE
    LB --> BOOKING
    LB --> WALLET
    LB --> BILLING
    LB --> NOTIFICATION
    LB --> ADMIN
    
    AUTH --> TB
    USER --> TB
    VEHICLE --> TB
    BOOKING --> TB
    NOTIFICATION --> TB
    
    WALLET --> PG
    NOTIFICATION --> FCM
    NOTIFICATION --> SMS
    NOTIFICATION --> SMTP
    
    BAAS Backend Services --> BAASDB
    BAAS Backend Services --> REDIS
    TB --> TBDB
    TB --> TSDB
    
    RULE --> BOOKING
    RULE --> NOTIFICATION
    
    STATION --> EDGE
    BATTERY --> EDGE
    EDGE --> TB
    TB --> RULE
```

### Service Architecture Principles

1. **Microservices**: Each business domain is a separate service with its own database
2. **Event-Driven**: Services communicate via events and message queues
3. **API-First**: All services expose REST APIs with OpenAPI specifications
4. **Stateless**: Services are stateless to enable horizontal scaling
5. **Idempotent**: All critical operations support idempotency keys
6. **Circuit Breaker**: Resilience patterns for external service calls

## Components and Interfaces

### 1. Authentication Service

**Responsibilities:**
- JWT token validation and refresh
- Integration with ThingsBoard authentication
- Role-based access control (RBAC)
- Session management

**Key APIs:**
```
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET /api/v1/auth/profile
```

**Integration Pattern:**
- Validates ThingsBoard JWT tokens
- Maintains user session state in Redis
- Provides unified authentication for all BAAS services

### 2. User Management Service

**Responsibilities:**
- User registration and profile management
- KYC status tracking
- ThingsBoard user synchronization
- Customer relationship management

**Key APIs:**
```
POST /api/v1/users/register
GET /api/v1/users/{id}
PUT /api/v1/users/{id}
POST /api/v1/users/{id}/kyc
GET /api/v1/users/{id}/kyc
PUT /api/v1/users/{id}/kyc
```

**Data Model:**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    tb_user_id VARCHAR(36) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(15),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    kyc_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE kyc_documents (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    user_photo_url TEXT,
    adhar_card VARCHAR(12),
    adhar_front_url TEXT,
    adhar_back_url TEXT,
    pan_card VARCHAR(10),
    pan_card_url TEXT,
    driving_license VARCHAR(20),
    driving_license_url TEXT,
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    verified_by UUID,
    verified_at TIMESTAMP,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. Vehicle Management Service

**Responsibilities:**
- Vehicle registration and management
- NFC UID generation and management
- ThingsBoard asset/device creation
- Vehicle compatibility validation

**Key APIs:**
```
POST /api/v1/vehicles
GET /api/v1/vehicles
PUT /api/v1/vehicles/{id}
DELETE /api/v1/vehicles/{id}
GET /api/v1/vehicles/{id}/compatibility
```

**Data Model:**
```sql
CREATE TABLE vehicles (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type ENUM('2W', '3W', 'E-rickshaw') NOT NULL,
    battery_config ENUM('single', 'dual') NOT NULL,
    plate_no VARCHAR(20) UNIQUE NOT NULL,
    nfc_uid VARCHAR(50) UNIQUE NOT NULL,
    is_iot_enabled BOOLEAN DEFAULT FALSE,
    tb_asset_id VARCHAR(36),
    tb_device_id VARCHAR(36),
    tb_access_token VARCHAR(100),
    status ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 4. Booking Management Service

**Responsibilities:**
- Booking lifecycle management
- Station and bay availability
- QR/NFC token generation and validation
- Booking state machine implementation

**Key APIs:**
```
POST /api/v1/bookings
GET /api/v1/bookings
PUT /api/v1/bookings/{id}/extend
DELETE /api/v1/bookings/{id}
POST /api/v1/swap/validate
GET /api/v1/stations/availability
```

**State Machine:**
```mermaid
stateDiagram-v2
    [*] --> RESERVED
    RESERVED --> CHECKED_IN : User arrives at station
    RESERVED --> CANCELLED : User cancels
    RESERVED --> EXPIRED : Booking expires
    CHECKED_IN --> SWAPPING : Validation successful
    SWAPPING --> COMPLETED : Swap successful
    SWAPPING --> FAILED : Swap failed
    COMPLETED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
    FAILED --> DISPUTE
    DISPUTE --> COMPLETED : Resolved
    DISPUTE --> REFUNDED : Refund issued
    REFUNDED --> [*]
```

**Data Model:**
```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    vehicle_id UUID REFERENCES vehicles(id),
    station_id UUID NOT NULL,
    bay_count INTEGER NOT NULL,
    slot_start TIMESTAMP NOT NULL,
    slot_end TIMESTAMP NOT NULL,
    status ENUM('reserved', 'checked_in', 'swapping', 'completed', 'cancelled', 'expired', 'failed', 'dispute', 'refunded') DEFAULT 'reserved',
    pre_hold_amount DECIMAL(10,2) NOT NULL,
    final_amount DECIMAL(10,2),
    qr_token TEXT,
    nfc_token TEXT,
    idempotency_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE stations (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    address TEXT,
    tb_device_id VARCHAR(36),
    status ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bays (
    id UUID PRIMARY KEY,
    station_id UUID REFERENCES stations(id),
    bay_index INTEGER NOT NULL,
    bay_type ENUM('single', 'dual') NOT NULL,
    status ENUM('available', 'occupied', 'charging', 'maintenance') DEFAULT 'available',
    battery_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Wallet & Payment Service

**Responsibilities:**
- Wallet balance management
- Payment gateway integration
- Transaction ledger maintenance
- Hold/capture/refund operations

**Key APIs:**
```
GET /api/v1/wallets/{userId}
POST /api/v1/wallets/{userId}/topup
POST /api/v1/wallets/{userId}/hold
POST /api/v1/wallets/{userId}/capture
POST /api/v1/wallets/{userId}/refund
GET /api/v1/wallets/{userId}/transactions
```

**Data Model:**
```sql
CREATE TABLE wallets (
    user_id UUID PRIMARY KEY REFERENCES users(id),
    balance_cents BIGINT DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'INR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    amount_cents BIGINT NOT NULL,
    type ENUM('HOLD', 'DEBIT', 'CREDIT', 'REFUND', 'RELEASE') NOT NULL,
    status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    related_booking_id UUID,
    payment_gateway_id VARCHAR(255),
    idempotency_key VARCHAR(255) UNIQUE,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6. Billing Service

**Responsibilities:**
- Pricing calculation
- Invoice generation
- GST compliance
- Billing reconciliation

**Key APIs:**
```
POST /api/v1/billing/calculate
POST /api/v1/billing/invoice
GET /api/v1/invoices/{id}
GET /api/v1/invoices/{id}/pdf
POST /api/v1/billing/reconcile
```

**Data Model:**
```sql
CREATE TABLE pricing_plans (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('per_kwh', 'per_swap', 'flat_daily', 'subscription') NOT NULL,
    rate_per_kwh DECIMAL(10,4),
    flat_fee_cents BIGINT,
    subscription_period_days INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    booking_id UUID REFERENCES bookings(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    subtotal_cents BIGINT NOT NULL,
    tax_cents BIGINT NOT NULL,
    total_cents BIGINT NOT NULL,
    gst_rate DECIMAL(5,2),
    hsn_code VARCHAR(10),
    status ENUM('draft', 'issued', 'paid', 'cancelled') DEFAULT 'draft',
    pdf_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Notification Service

**Responsibilities:**
- Multi-channel notification delivery
- Template management
- Delivery tracking and retries
- Integration with ThingsBoard notifications

**Key APIs:**
```
POST /api/v1/notifications/send
GET /api/v1/notifications/history
PUT /api/v1/notifications/preferences
GET /api/v1/notifications/templates
```

**Data Model:**
```sql
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('booking_confirmed', 'swap_completed', 'wallet_low', 'payment_failed') NOT NULL,
    channels JSON NOT NULL, -- ['push', 'sms', 'email']
    subject_template TEXT,
    body_template TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notification_logs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    template_id UUID REFERENCES notification_templates(id),
    channel ENUM('push', 'sms', 'email') NOT NULL,
    status ENUM('pending', 'sent', 'delivered', 'failed') DEFAULT 'pending',
    external_id VARCHAR(255),
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE smtp_settings (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    host VARCHAR(255) NOT NULL,
    port INTEGER NOT NULL,
    username VARCHAR(255),
    password VARCHAR(255),
    use_tls BOOLEAN DEFAULT TRUE,
    use_ssl BOOLEAN DEFAULT FALSE,
    from_email VARCHAR(255) NOT NULL,
    from_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**SMTP Configuration:**
- **Environment Variables**: SMTP settings configurable via .env file
- **Admin Dashboard**: SMTP configuration manageable through admin interface
- **Multiple Providers**: Support for multiple SMTP servers with failover
- **Security**: Encrypted password storage and TLS/SSL support

**SMTP Environment Variables:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=noreply@hylectrix.com
SMTP_PASSWORD=encrypted_password
SMTP_USE_TLS=true
SMTP_FROM_EMAIL=noreply@hylectrix.com
SMTP_FROM_NAME=Hylectrix BaaS Platform
```

### 8. Admin & Reporting Service

**Responsibilities:**
- Business intelligence dashboards
- Revenue and utilization reports
- Fleet management analytics
- Data export capabilities

**Key APIs:**
```
GET /api/v1/admin/reports/revenue
GET /api/v1/admin/reports/utilization
GET /api/v1/admin/reports/fleet
GET /api/v1/admin/export/{reportType}
```

## Data Models

### Core Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : owns
    USERS ||--|| WALLETS : has
    USERS ||--o{ BOOKINGS : makes
    USERS ||--o{ WALLET_TRANSACTIONS : has
    VEHICLES ||--o{ BOOKINGS : used_in
    BOOKINGS ||--o{ SWAP_LOGS : generates
    BOOKINGS ||--|| INVOICES : billed_as
    STATIONS ||--o{ BAYS : contains
    STATIONS ||--o{ BOOKINGS : hosts
    PRICING_PLANS ||--o{ INVOICES : applied_to
    NOTIFICATION_TEMPLATES ||--o{ NOTIFICATION_LOGS : generates
```

### Audit and Logging Tables

```sql
CREATE TABLE swap_logs (
    id UUID PRIMARY KEY,
    booking_id UUID REFERENCES bookings(id),
    station_id UUID NOT NULL,
    bay_ids JSON NOT NULL,
    swap_type ENUM('qr', 'nfc') NOT NULL,
    battery_in_ids JSON,
    battery_out_ids JSON,
    energy_consumed_kwh DECIMAL(8,3),
    amount_charged_cents BIGINT,
    swap_duration_minutes INTEGER,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE swap_attempts (
    id UUID PRIMARY KEY,
    station_id UUID NOT NULL,
    validation_method ENUM('qr', 'nfc') NOT NULL,
    token_data TEXT,
    nfc_uid VARCHAR(50),
    success BOOLEAN NOT NULL,
    failure_reason TEXT,
    user_id UUID,
    booking_id UUID,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Wallet balance is insufficient for this booking",
    "details": {
      "required_amount": 15000,
      "current_balance": 5000,
      "currency": "INR"
    },
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "req_123456789"
  }
}
```

### Error Categories

1. **Authentication Errors (401)**
   - INVALID_TOKEN
   - TOKEN_EXPIRED
   - UNAUTHORIZED_ACCESS

2. **Validation Errors (400)**
   - INVALID_INPUT
   - MISSING_REQUIRED_FIELD
   - INVALID_VEHICLE_TYPE

3. **Business Logic Errors (422)**
   - INSUFFICIENT_BALANCE
   - BOOKING_EXPIRED
   - STATION_UNAVAILABLE
   - VEHICLE_INCOMPATIBLE

4. **System Errors (500)**
   - DATABASE_ERROR
   - EXTERNAL_SERVICE_ERROR
   - INTERNAL_SERVER_ERROR

### Retry and Circuit Breaker Patterns

```javascript
// Example circuit breaker configuration
const circuitBreakerConfig = {
  timeout: 3000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
  rollingCountTimeout: 10000,
  rollingCountBuckets: 10
};
```

## Testing Strategy

### Unit Testing
- **Coverage Target**: 90% code coverage
- **Framework**: Jest for Node.js services
- **Mocking**: Mock external dependencies (ThingsBoard, Payment Gateways)
- **Test Data**: Factory pattern for test data generation

### Integration Testing
- **API Testing**: Postman/Newman for API contract testing
- **Database Testing**: Test database transactions and rollbacks
- **Message Queue Testing**: Test event publishing and consumption

### End-to-End Testing
- **User Flows**: Complete booking and swap workflows
- **Payment Flows**: Wallet operations and payment gateway integration
- **Notification Flows**: Multi-channel notification delivery

### Load Testing
- **Booking Load**: 1000 concurrent bookings per minute
- **Swap Validation**: 500 concurrent swap validations per minute
- **Payment Processing**: 200 concurrent payment operations per minute

### Security Testing
- **Authentication**: JWT token validation and expiry
- **Authorization**: Role-based access control
- **Input Validation**: SQL injection and XSS prevention
- **Payment Security**: PCI compliance testing

## Integration Patterns

### ThingsBoard Integration

**Authentication Flow:**
```mermaid
sequenceDiagram
    participant User
    participant BAAS
    participant TB
    
    User->>BAAS: Login Request
    BAAS->>TB: Authenticate User
    TB-->>BAAS: JWT Token
    BAAS-->>User: JWT Token
    User->>BAAS: API Request + JWT
    BAAS->>BAAS: Validate JWT
    BAAS-->>User: API Response
```

**Device Control Flow:**
```mermaid
sequenceDiagram
    participant BAAS
    participant TB
    participant Station
    
    BAAS->>TB: RPC Command (openBay)
    TB->>Station: Forward RPC
    Station-->>TB: Telemetry (bay opened)
    TB->>BAAS: Webhook (bay status)
    BAAS->>BAAS: Update booking status
```

### Payment Gateway Integration

**Razorpay Integration:**
```javascript
// Webhook handler for payment status
app.post('/webhooks/razorpay', (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const payload = JSON.stringify(req.body);
  
  if (validateSignature(payload, signature)) {
    processPaymentEvent(req.body);
  }
  
  res.status(200).send('OK');
});
```

### Event-Driven Architecture

**Event Types:**
- `user.registered`
- `vehicle.registered`
- `booking.created`
- `booking.confirmed`
- `swap.started`
- `swap.completed`
- `payment.processed`
- `notification.sent`

**Message Queue Configuration:**
```yaml
# Redis Streams configuration
redis:
  streams:
    - name: "booking-events"
      consumer_group: "billing-service"
    - name: "payment-events"
      consumer_group: "notification-service"
```

## Security Architecture

### Authentication & Authorization

**JWT Token Structure:**
```json
{
  "sub": "user-uuid",
  "tb_user_id": "tb-user-uuid",
  "roles": ["customer"],
  "permissions": ["booking:create", "wallet:read"],
  "exp": 1640995200,
  "iat": 1640908800
}
```

**Role-Based Access Control:**
```yaml
roles:
  customer:
    permissions:
      - booking:create
      - booking:read:own
      - wallet:read:own
      - wallet:topup:own
  
  admin:
    permissions:
      - booking:read:all
      - reports:read
      - stations:manage
  
  operator:
    permissions:
      - stations:read
      - bookings:read:station
```

### Data Encryption

**At Rest:**
- Database encryption using AES-256
- Sensitive fields (Adhar, payment info) encrypted with separate keys
- Key rotation every 90 days

**In Transit:**
- TLS 1.3 for all API communications
- mTLS for service-to-service communication
- Certificate pinning for mobile apps

### API Security

**Rate Limiting:**
```yaml
rate_limits:
  booking_create: 10/minute
  wallet_topup: 5/minute
  swap_validate: 20/minute
  default: 100/minute
```

**Input Validation:**
```javascript
// Example validation schema
const bookingSchema = {
  vehicle_id: { type: 'uuid', required: true },
  station_id: { type: 'uuid', required: true },
  slot_start: { type: 'datetime', required: true },
  slot_end: { type: 'datetime', required: true }
};
```

This comprehensive design provides a robust, scalable, and secure foundation for the BaaS platform, ensuring seamless integration with ThingsBoard while maintaining clear separation of concerns and supporting future growth requirements.