<!--
#######################
Author: Hylectrix Energy Pvt. Ltd. ("COMPANY") CONFIDENTIAL
Email: hello@hylectrix.com
Copyright (c) 2023-2025 Hylectrix Energy Pvt. Ltd. All Rights Reserved.
Dissemination of this information or reproduction of this material is strictly forbidden
unless prior written permission is obtained from COMPANY.
Desc: BaaS Platform Requirements Document
Created:
Modified:
#######################
-->

# BaaS Platform Requirements Document

## Introduction

The Battery-as-a-Service (BaaS) Platform is a comprehensive IoT-enabled system that provides battery swapping services for electric vehicles. The platform integrates with ThingsBoard CE for device management and telemetry while implementing critical business logic for user management, vehicle registration, swap management, billing & payments, fleet operations, and notifications.

The system supports both online-only flows (QR/NFC validation) and future IoT-enabled vehicle integration, providing a scalable foundation for battery-as-a-service operations.

## Requirements

### Requirement 1: User Management & Authentication

**User Story:** As a customer, I want to register and authenticate in the system so that I can access BaaS services and manage my account.

#### Acceptance Criteria

1. WHEN a user submits signup information (email, password, firstName, lastName, phone) THEN the system SHALL create a customer user in ThingsBoard and store user data in BAAS database
2. WHEN a user logs in THEN the system SHALL authenticate via ThingsBoard API and return a JWT token that works for both TB and BAAS APIs
3. WHEN user registration is complete THEN the system SHALL initialize a wallet with zero balance and set KYC status to pending
4. IF user provides invalid credentials THEN the system SHALL return appropriate error messages
5. WHEN a user is created THEN the system SHALL assign a unique user ID and link it to the ThingsBoard user ID
6. WHEN a registered user submits KYC documents (user photo, adharCard with front/back photos, PAN, driving license) from profile page THEN the system SHALL store documents securely and update KYC status
7. WHEN KYC documents are submitted THEN the system SHALL allow admin verification and provide rejection reasons if needed

### Requirement 2: Vehicle Registration & Management

**User Story:** As a customer, I want to register my vehicles so that I can book battery swaps for compatible battery configurations.

#### Acceptance Criteria

1. WHEN a user submits vehicle information (type, batteryConfig, plateNo, is_iot_enabled) THEN the system SHALL validate and store the vehicle in BAAS database
2. WHEN a vehicle is registered THEN the system SHALL generate a unique NFC UID for the vehicle
3. IF vehicle is not IoT-enabled THEN the system SHALL create an Asset in ThingsBoard
4. IF vehicle is IoT-enabled THEN the system SHALL create a Device in ThingsBoard with access token
5. WHEN vehicle registration is complete THEN the system SHALL support vehicle types: 2W, 3W, E-rickshaw with single or dual battery configurations
6. WHEN a user views their vehicles THEN the system SHALL display all registered vehicles with their current status

### Requirement 3: Battery Booking System

**User Story:** As a customer, I want to book battery swap slots so that I can reserve batteries at specific stations and times.

#### Acceptance Criteria

1. WHEN a user requests to book a swap THEN the system SHALL check wallet balance against minimum required amount
2. WHEN creating a booking THEN the system SHALL place a hold on the wallet for estimated swap cost
3. WHEN a booking is created THEN the system SHALL generate both signed QR token and NFC token with expiry
4. WHEN a user searches for stations THEN the system SHALL filter by vehicle compatibility and battery availability
5. IF booking time is within 5 minutes of expiry THEN the system SHALL allow one-time extension of 15 minutes
6. WHEN a user cancels a booking THEN the system SHALL release the wallet hold and apply cancellation policy
7. WHEN booking expires THEN the system SHALL automatically release holds and mark booking as expired

### Requirement 4: Swap Validation & Processing

**User Story:** As a customer, I want to validate my booking using QR code or NFC so that I can complete battery swaps at stations.

#### Acceptance Criteria

1. WHEN a QR code is scanned at a station THEN the system SHALL verify token signature, expiry, and booking validity
2. WHEN an NFC card is tapped at a station THEN the system SHALL validate NFC UID against active booking tokens
3. WHEN validation succeeds THEN the system SHALL find compatible free bays and issue RPC commands to open discharge bays
4. WHEN batteries are inserted THEN the system SHALL calculate billing, debit wallet, and open charged battery bays
5. WHEN swap is completed THEN the system SHALL log the transaction in swap_logs and swap_attempts tables
6. IF validation fails THEN the system SHALL log the attempt with failure reason and deny access
7. WHEN swap processing occurs THEN the system SHALL ensure atomic operations for billing and bay management

### Requirement 5: Wallet & Payment Management

**User Story:** As a customer, I want to manage my wallet and payments so that I can fund my battery swaps and track transactions.

#### Acceptance Criteria

1. WHEN a user tops up their wallet THEN the system SHALL integrate with payment gateways (Razorpay/Stripe) and update balance
2. WHEN a booking is created THEN the system SHALL place a hold transaction on the wallet
3. WHEN a swap is completed THEN the system SHALL capture the hold and create a debit transaction
4. WHEN a booking is cancelled THEN the system SHALL release the hold transaction
5. WHEN any wallet operation occurs THEN the system SHALL maintain an immutable transaction ledger
6. WHEN a payment is processed THEN the system SHALL handle webhook notifications for payment status updates
7. IF wallet balance is insufficient THEN the system SHALL prevent booking creation and notify the user

### Requirement 6: Billing & Invoicing

**User Story:** As a customer, I want to receive proper invoices for my swaps so that I have records for my transactions and tax compliance.

#### Acceptance Criteria

1. WHEN a swap is completed THEN the system SHALL generate an invoice with GST calculation and tax breakup
2. WHEN an invoice is created THEN the system SHALL include GSTIN, HSN codes, and be exportable as PDF
3. WHEN billing occurs THEN the system SHALL support multiple pricing models (per kWh, per swap, flat fee, subscription)
4. WHEN calculating charges THEN the system SHALL use battery telemetry or station energy meters for accurate billing
5. WHEN invoices are generated THEN the system SHALL maintain immutable records for audit compliance
6. WHEN billing reconciliation runs THEN the system SHALL match swap logs against payments and device telemetry

### Requirement 7: Fleet & Admin Management

**User Story:** As an administrator, I want comprehensive dashboards and reports so that I can monitor operations, revenue, and fleet utilization.

#### Acceptance Criteria

1. WHEN accessing admin dashboards THEN the system SHALL display revenue reports (daily/weekly/monthly)
2. WHEN viewing utilization reports THEN the system SHALL show swaps per station, average swaps per bay, and downtime
3. WHEN monitoring battery lifecycle THEN the system SHALL track SOH and predict replacement needs
4. WHEN generating reports THEN the system SHALL support CSV/PDF export and scheduled reporting
5. WHEN analyzing data THEN the system SHALL use ETL processes to create reporting schemas with daily rollups
6. WHEN accessing admin features THEN the system SHALL enforce role-based access control

### Requirement 8: Notifications System

**User Story:** As a customer, I want to receive notifications about my bookings, swaps, and account status so that I stay informed about important events.

#### Acceptance Criteria

1. WHEN booking is confirmed THEN the system SHALL send push notification via ThingsBoard and SMS/email
2. WHEN swap is completed THEN the system SHALL notify user with transaction details
3. WHEN wallet balance is low THEN the system SHALL send alert notifications
4. WHEN notifications fail THEN the system SHALL implement retry logic and maintain delivery logs
5. WHEN users configure preferences THEN the system SHALL respect notification channel preferences (SMS/email/push)
6. WHEN admin configures SMTP settings THEN the system SHALL allow configuration via admin dashboard and environment variables
7. WHEN SMTP configuration changes THEN the system SHALL validate settings and support multiple SMTP providers with failover
6. WHEN IoT events occur THEN the system SHALL route device alarms through ThingsBoard notification center

### Requirement 9: Station & Device Integration

**User Story:** As a system operator, I want seamless integration with ThingsBoard for device management so that stations can be monitored and controlled effectively.

#### Acceptance Criteria

1. WHEN stations report telemetry THEN ThingsBoard SHALL forward events to BAAS via Rule Engine
2. WHEN BAAS needs to control stations THEN the system SHALL issue RPC commands via ThingsBoard REST API
3. WHEN devices go offline THEN the system SHALL handle queued events and reconcile when reconnected
4. WHEN telemetry is received THEN the system SHALL process battery status, bay occupancy, and environmental data
5. WHEN station operations occur THEN the system SHALL maintain audit logs of all device interactions

### Requirement 10: Security & Compliance

**User Story:** As a platform operator, I want robust security measures so that user data, payments, and operations are protected.

#### Acceptance Criteria

1. WHEN tokens are generated THEN the system SHALL use JWT signing with private keys and enforce expiry
2. WHEN API calls are made THEN the system SHALL validate JWT tokens and enforce rate limiting
3. WHEN payment data is processed THEN the system SHALL comply with PCI/UPI security standards
4. WHEN storing sensitive data THEN the system SHALL use encryption and secure key management
5. WHEN accessing admin functions THEN the system SHALL enforce role-based access control
6. WHEN audit events occur THEN the system SHALL maintain comprehensive logs for compliance

### Requirement 11: Mobile Application Integration

**User Story:** As a customer, I want a mobile app that integrates with ThingsBoard dashboards so that I can manage all BaaS services from one application.

#### Acceptance Criteria

1. WHEN using the mobile app THEN the system SHALL extend ThingsBoard Flutter app with BAAS modules
2. WHEN authenticating THEN the system SHALL use single JWT for both TB dashboards and BAAS APIs
3. WHEN viewing dashboards THEN the system SHALL display real-time telemetry from ThingsBoard
4. WHEN managing wallet THEN the system SHALL provide balance display, recharge, and transaction history
5. WHEN booking swaps THEN the system SHALL provide station discovery, slot booking, and QR code generation
6. WHEN receiving notifications THEN the system SHALL handle push alerts via Firebase Cloud Messaging

### Requirement 12: Scalability & Performance

**User Story:** As a platform operator, I want the system to handle high loads and scale effectively so that it can support growing user base and transaction volume.

#### Acceptance Criteria

1. WHEN system load increases THEN the architecture SHALL scale horizontally for booking and billing services
2. WHEN processing telemetry THEN ThingsBoard SHALL handle high-volume device data ingestion
3. WHEN storing time-series data THEN the system SHALL use appropriate TSDB solutions for long-term retention
4. WHEN monitoring performance THEN the system SHALL provide metrics, traces, and alerting
5. WHEN deploying updates THEN the system SHALL support automated CI/CD with zero-downtime deployments
6. WHEN deploying to production THEN the system SHALL run in Docker containers orchestrated by Kubernetes
7. WHEN scaling services THEN the system SHALL support horizontal pod autoscaling and load balancing