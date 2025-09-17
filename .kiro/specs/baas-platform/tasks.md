<!--
#######################
Author: Hylectrix Energy Pvt. Ltd. ("COMPANY") CONFIDENTIAL
Email: hello@hylectrix.com
Copyright (c) 2023-2025 Hylectrix Energy Pvt. Ltd. All Rights Reserved.
Dissemination of this information or reproduction of this material is strictly forbidden
unless prior written permission is obtained from COMPANY.
Desc: BaaS Platform Implementation Plan
Created:
Modified:
#######################
-->

# BaaS Platform Implementation Plan

## Backend Development Tasks

- [ ] 1. Set up project foundation and core infrastructure
  - Create Node.js/Express backend project structure with TypeScript in hylectrix-backend directory
  - Set up database connection with PostgreSQL and migration system
  - Configure Redis for caching and session management
  - Implement basic logging, error handling, and health check endpoints
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: All requirements depend on solid foundation_

- [ ] 2. Implement core authentication and JWT integration
  - Create JWT validation middleware that accepts ThingsBoard tokens
  - Implement user session management with Redis
  - Build role-based access control (RBAC) system
  - Create authentication endpoints (login, refresh, logout, profile)
  - Write unit tests for authentication flows
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 1.1, 1.2, 10.1, 10.2_

- [ ] 3. Build user management service and database schema
  - Create users table migration and model
  - Implement user registration API that creates TB customer users
  - Build user profile management endpoints (GET, PUT)
  - Create ThingsBoard API integration service for user operations
  - Write unit tests for user management operations
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 1.1, 1.3, 1.5_

- [ ] 4. Implement KYC document management system
  - Create kyc_documents table migration and model
  - Build file upload service for document photos (user photo, adhar front/back, PAN, license)
  - Implement KYC submission API (POST /api/v1/users/{id}/kyc)
  - Create KYC status management endpoints (GET, PUT)
  - Build admin KYC verification workflow with approval/rejection
  - Write unit tests for KYC document handling
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 1.6, 1.7_

- [ ] 5. Create vehicle management service
  - Create vehicles table migration with NFC UID generation
  - Implement vehicle registration API with ThingsBoard asset/device creation
  - Build vehicle compatibility validation logic
  - Create vehicle management endpoints (CRUD operations)
  - Implement NFC UID generation and management
  - Write unit tests for vehicle operations and TB integration
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

- [ ] 6. Build station and bay management system
  - Create stations and bays table migrations and models
  - Implement station discovery API with location-based filtering
  - Build bay availability checking and reservation logic
  - Create station management endpoints for admin operations
  - Implement compatibility checking between vehicles and station bays
  - Write unit tests for station and bay operations
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 3.4, 9.1_

- [ ] 7. Implement wallet service with transaction ledger
  - Create wallets and wallet_transactions table migrations
  - Build wallet balance management with atomic operations
  - Implement hold/capture/refund transaction patterns
  - Create wallet endpoints (balance, topup, transactions history)
  - Build idempotency handling for all wallet operations
  - Write unit tests for wallet operations and transaction integrity
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [ ] 8. Create booking management service with state machine
  - Create bookings table migration and model
  - Implement booking state machine (reserved → checked_in → swapping → completed)
  - Build booking creation API with wallet hold integration
  - Create booking management endpoints (extend, cancel, view)
  - Implement booking expiry handling with automated cleanup
  - Write unit tests for booking lifecycle and state transitions
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.6, 3.7_

- [ ] 9. Build QR and NFC token generation system
  - Implement JWT-based signed token generation for QR codes
  - Create NFC token generation bound to vehicle NFC UIDs
  - Build token validation service with signature verification
  - Implement token expiry handling and security measures
  - Create token management endpoints for booking integration
  - Write unit tests for token generation, validation, and security
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 4.1, 4.2, 4.6, 10.1_

- [ ] 10. Implement swap validation and processing service
  - Create swap_logs and swap_attempts table migrations
  - Build unified swap validation endpoint (/api/v1/swap/validate)
  - Implement QR code validation workflow with booking verification
  - Create NFC validation workflow with UID matching
  - Build ThingsBoard RPC integration for bay control commands
  - Write unit tests for swap validation and processing flows
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 9.2_

- [ ] 11. Create payment gateway integration service
  - Implement Razorpay SDK integration for Indian payments (UPI, cards)
  - Build payment webhook handlers for status updates
  - Create payment initiation and capture workflows
  - Implement payment failure handling and retry logic
  - Build payment reconciliation service
  - Write unit tests for payment flows and webhook handling
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 5.1, 5.6_

- [ ] 12. Build billing and pricing engine
  - Create pricing_plans and invoices table migrations
  - Implement pluggable pricing calculation engine (per kWh, per swap, flat fee)
  - Build billing calculation service with energy consumption data
  - Create invoice generation with GST compliance
  - Implement billing reconciliation between swaps and payments
  - Write unit tests for pricing calculations and billing accuracy
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 13. Implement notification system with multi-channel support
  - Create notification_templates and notification_logs table migrations
  - Build notification service with template management
  - Implement ThingsBoard notification API integration for push notifications
  - Create SMS integration (Twilio/Fast2SMS) for critical alerts
  - Build email notification service with configurable SMTP settings
  - Implement retry logic and delivery tracking
  - Write unit tests for notification delivery and retry mechanisms
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [ ] 14. Create admin dashboard and reporting service
  - Build revenue reporting API with daily/weekly/monthly aggregations
  - Implement utilization reports (swaps per station, bay efficiency)
  - Create fleet management analytics and battery lifecycle tracking
  - Build data export functionality (CSV/PDF)
  - Implement ETL processes for reporting data aggregation
  - Write unit tests for report generation and data accuracy
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 15. Implement ThingsBoard integration service
  - Create ThingsBoard API client service with authentication
  - Build telemetry event processing from TB Rule Engine webhooks
  - Implement RPC command service for station control
  - Create device/asset management integration
  - Build offline reconciliation for Edge connectivity issues
  - Write unit tests for TB integration and event processing
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 16. Build comprehensive API documentation and validation
  - Create OpenAPI specifications for all service endpoints
  - Implement request/response validation middleware
  - Build API rate limiting and throttling
  - Create comprehensive API documentation with examples
  - Implement API versioning strategy
  - Write integration tests for all API endpoints
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 10.3, 10.4, 12.4_

- [ ] 17. Implement security hardening and compliance
  - Add input sanitization and SQL injection prevention
  - Implement data encryption for sensitive fields (KYC documents)
  - Create audit logging for all critical operations
  - Build PCI compliance measures for payment data
  - Implement certificate management and TLS configuration
  - Write security tests and penetration testing scenarios
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_

- [ ] 18. Create monitoring and observability infrastructure
  - Implement Prometheus metrics collection for all services
  - Build health check endpoints with dependency monitoring
  - Create structured logging with correlation IDs
  - Implement distributed tracing for request flows
  - Build alerting for critical system failures
  - Write monitoring tests and alert validation
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 12.4_

## Frontend Development Tasks

- [ ] 19. Set up BaaS frontend foundation in hylectrix-dashboard
  - Extend existing hylectrix-dashboard project structure with BaaS modules
  - Create BaaS API service layer for React components
  - Implement unified authentication for both TB dashboards and BAAS APIs
  - Add BaaS-specific routing and navigation structure
  - Create shared UI components and themes consistent with TB dashboard
  - Implement state management (Redux/Context) for BaaS features
  - Add error handling and loading states for BaaS operations
  - Create responsive design system for mobile and desktop
  - Write unit tests for new React components and services
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 11.1, 11.2, 11.3_

- [ ] 20. Create customer vehicle management pages
  - Build vehicle registration form with type and battery config selection
  - Create vehicle list page with status indicators and NFC UID display
  - Implement vehicle details page with ThingsBoard asset/device integration
  - Add vehicle compatibility checking UI for station booking
  - Create vehicle status management interface (active/inactive/maintenance)
  - Implement vehicle photo upload and management
  - Add vehicle QR code generation and display
  - Create vehicle edit and delete functionality
  - Write React component tests for vehicle management pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

- [ ] 21. Build customer KYC and profile management pages
  - Create user profile management page with editable fields
  - Implement KYC document upload interface with drag-and-drop
  - Build document preview and validation components
  - Create KYC status tracking page with progress indicators
  - Add document re-upload capability for rejected submissions
  - Implement profile photo upload and management
  - Create password change and security settings page
  - Add account deletion and data export functionality
  - Write React component tests for KYC and profile pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 1.6, 1.7_

- [ ] 22. Implement customer booking and station discovery pages
  - Create interactive station map with location-based filtering
  - Build station details page with bay availability and compatibility
  - Implement booking creation flow with time slot selection
  - Create booking management page (view, extend, cancel bookings)
  - Add booking history page with status tracking and filters
  - Implement QR code display for swap validation
  - Create booking confirmation and receipt pages
  - Add real-time booking status updates via WebSocket
  - Write React component tests for booking pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.1, 4.2_

- [ ] 23. Create customer wallet and payment pages
  - Build wallet dashboard with balance display and transaction history
  - Implement wallet top-up page with payment gateway integration
  - Create transaction details pages with invoice download
  - Add payment method management interface
  - Implement wallet hold/capture/refund status tracking
  - Create low balance alerts and auto-recharge settings
  - Add payment failure handling and retry interfaces
  - Implement transaction search and filtering
  - Write React component tests for wallet and payment pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [ ] 24. Build customer swap validation and history pages
  - Create swap validation page with QR code scanner integration
  - Implement NFC validation interface for vehicle identification
  - Build swap history page with detailed transaction logs
  - Create swap status tracking with real-time updates
  - Add swap receipt and invoice download functionality
  - Implement swap dispute reporting interface
  - Create energy consumption tracking and analytics
  - Add swap location and duration tracking
  - Write React component tests for swap pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 25. Create admin user management and KYC verification pages
  - Build user management interface with search, pagination, and filters
  - Create user details page with profile and activity history
  - Implement KYC verification workflow with document review
  - Add bulk user operations (approve, reject, export)
  - Create user statistics dashboard with charts and metrics
  - Implement user communication interface (messages, notifications)
  - Add user role and permission management
  - Create user audit trail and activity logs
  - Write React component tests for admin user management pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 1.6, 1.7, 7.6_

- [ ] 26. Build admin station and fleet management pages
  - Create station management interface with real-time status monitoring
  - Build bay management page with availability and maintenance tracking
  - Implement station configuration and settings management
  - Add fleet analytics dashboard with battery lifecycle tracking
  - Create station performance metrics and utilization reports
  - Implement station maintenance scheduling and alerts
  - Add battery health monitoring and replacement tracking
  - Create station map view with status indicators
  - Write React component tests for station and fleet management pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 7.2, 7.3, 9.1_

- [ ] 27. Implement admin reporting and analytics dashboards
  - Build revenue reporting dashboard with daily/weekly/monthly views
  - Create utilization reports with swaps per station and bay efficiency
  - Implement financial analytics with profit/loss tracking
  - Add customer analytics with usage patterns and segmentation
  - Create operational reports with downtime and maintenance metrics
  - Implement data export functionality (CSV, PDF, Excel)
  - Add scheduled reporting with email delivery
  - Create custom report builder with drag-and-drop interface
  - Write React component tests for reporting dashboards
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 28. Create admin booking and swap management pages
  - Build booking management interface with search and filtering
  - Create booking details page with customer and vehicle information
  - Implement booking modification and cancellation tools
  - Add swap monitoring dashboard with real-time status
  - Create dispute resolution interface with communication tools
  - Implement booking analytics with patterns and trends
  - Add manual booking creation for customer support
  - Create booking audit trail and history tracking
  - Write React component tests for booking management pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ] 29. Build admin notification and communication management
  - Create notification template management interface
  - Implement notification history and delivery tracking
  - Build bulk notification sending with user segmentation
  - Add SMTP configuration management page
  - Create notification analytics with open rates and engagement
  - Implement notification scheduling and automation
  - Add communication preferences management
  - Create notification testing and preview functionality
  - Write React component tests for notification management pages
  - Add Hylectrix Energy copyright headers to all React source files
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

## Mobile Application Development Tasks

- [ ] 30. Extend Flutter ThingsBoard App with BaaS foundation
  - Fork and extend flutter_thingsboard_app-v.1.7.0 with BaaS features
  - Create BaaS API service layer for Flutter app
  - Implement unified authentication for both TB dashboards and BAAS APIs
  - Add navigation structure for BaaS features alongside existing TB features
  - Create shared UI components and themes consistent with TB app
  - Implement state management (Provider/Bloc) for BaaS features
  - Add error handling and offline support for BaaS operations
  - Create responsive design for different screen sizes
  - Write unit tests for new Flutter components and services
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 11.1, 11.2, 11.3, 11.6_

- [ ] 31. Implement mobile vehicle management screens
  - Create vehicle registration screen with type and battery config selection
  - Build vehicle list screen with status indicators and NFC UID display
  - Implement vehicle details screen with ThingsBoard integration
  - Add vehicle photo capture and management
  - Create vehicle QR code generation and display
  - Implement vehicle status management (active/inactive/maintenance)
  - Add vehicle compatibility checking for station booking
  - Create vehicle edit and delete functionality
  - Write widget tests for vehicle management screens
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

- [ ] 32. Build mobile KYC and profile management screens
  - Create user profile management screen with editable fields
  - Implement KYC document capture with camera integration
  - Build document preview and validation screens
  - Create KYC status tracking with progress indicators
  - Add document re-upload capability for rejected submissions
  - Implement profile photo capture and management
  - Create security settings and password change screens
  - Add biometric authentication setup (fingerprint, face ID)
  - Write widget tests for KYC and profile screens
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 1.6, 1.7_

- [ ] 33. Create mobile booking and station discovery screens
  - Build interactive map for station discovery with GPS integration
  - Create station details screen with bay availability and directions
  - Implement booking creation flow with time slot selection
  - Add booking management screen (view, extend, cancel bookings)
  - Create booking history with status tracking and filters
  - Implement QR code generation and display for swap validation
  - Add booking notifications and reminders
  - Create offline booking capability with sync when online
  - Write widget tests for booking screens
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.1, 4.2_

- [ ] 34. Implement mobile wallet and payment screens
  - Create wallet dashboard with balance and transaction history
  - Build wallet top-up screen with payment gateway integration (UPI, cards)
  - Implement transaction details screens with receipt sharing
  - Add payment method management with secure storage
  - Create low balance alerts and auto-recharge settings
  - Implement payment failure handling and retry mechanisms
  - Add transaction search and filtering capabilities
  - Create spending analytics and budgeting tools
  - Write widget tests for wallet and payment screens
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [ ] 35. Build mobile swap validation and tracking screens
  - Create QR code scanner for swap validation with camera integration
  - Implement NFC reading capability for vehicle identification
  - Build swap progress tracking with real-time status updates
  - Create swap history with detailed transaction logs
  - Add swap receipt generation and sharing
  - Implement swap dispute reporting with photo evidence
  - Create energy consumption tracking and analytics
  - Add swap location tracking with GPS coordinates
  - Write widget tests for swap validation screens
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 36. Integrate mobile push notifications and real-time updates
  - Integrate Firebase Cloud Messaging for push notifications
  - Implement notification handling for booking confirmations and updates
  - Create in-app notification center with history and actions
  - Add real-time telemetry updates from ThingsBoard dashboards
  - Implement WebSocket connections for live booking and swap status
  - Create notification preferences and settings management
  - Add deep linking for notification actions (open booking, view wallet)
  - Implement background sync for offline-to-online data synchronization
  - Write integration tests for notification flows
  - Add Hylectrix Energy copyright headers to all Flutter source files
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 11.6_

## Testing and Quality Assurance Tasks

- [ ] 37. Implement comprehensive frontend testing
  - Create end-to-end test suites for critical user flows (booking, payment, swap)
  - Implement automated UI testing for React dashboard components
  - Build widget testing for Flutter app screens and components
  - Create visual regression testing for UI consistency
  - Implement accessibility testing for WCAG compliance
  - Add performance testing for page load times and responsiveness
  - Create cross-browser testing for web dashboard compatibility
  - Build automated testing for mobile app on different devices
  - Write comprehensive test documentation and procedures
  - Add Hylectrix Energy copyright headers to all test files
  - _Requirements: 12.1, 12.2, 12.3_

- [ ] 38. Build integrated system testing and deployment
  - Create full-stack integration tests connecting frontend to backend
  - Implement automated deployment testing for web and mobile releases
  - Build load testing for concurrent user scenarios
  - Create security testing for authentication and data protection
  - Implement monitoring and alerting for frontend applications
  - Add error tracking and crash reporting for production apps
  - Create automated rollback procedures for failed deployments
  - Build performance monitoring and optimization tools
  - Write deployment and maintenance documentation
  - Add Hylectrix Energy copyright headers to all deployment files
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

## Infrastructure and DevOps Tasks

- [ ] 39. Build automated testing and CI/CD pipeline
  - Create comprehensive unit test suite with 90% coverage
  - Build integration tests for service interactions
  - Implement end-to-end tests for critical user flows
  - Create load testing scenarios for booking and swap operations
  - Build automated deployment pipeline with Docker
  - Write performance tests and benchmarking
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 12.1, 12.2, 12.3, 12.5_

- [ ] 40. Implement data backup and disaster recovery
  - Create automated database backup procedures
  - Build data restoration and recovery processes
  - Implement cross-region data replication
  - Create disaster recovery runbooks and procedures
  - Build data migration and rollback capabilities
  - Write disaster recovery tests and validation procedures
  - Add Hylectrix Energy copyright headers to all source files (.js, .ts, .sql, .md, .json)
  - _Requirements: 12.5_

- [ ] 41. Create Docker containerization for all services
  - Build Dockerfiles for each microservice (auth, user, vehicle, booking, wallet, billing, notification, admin)
  - Create multi-stage Docker builds for optimized production images
  - Implement Docker Compose for local development environment
  - Configure environment variable management and secrets handling
  - Build database migration containers and init scripts
  - Create health check endpoints for container orchestration
  - Write Docker build and deployment scripts
  - Add Hylectrix Energy copyright headers to all Docker and deployment files
  - _Requirements: 12.5_

- [ ] 42. Implement Kubernetes deployment and orchestration
  - Create Kubernetes deployment manifests for all services
  - Build Kubernetes services and ingress configurations
  - Implement ConfigMaps and Secrets for configuration management
  - Create Horizontal Pod Autoscaler (HPA) for auto-scaling
  - Build persistent volume claims for database storage
  - Implement service mesh (Istio) for inter-service communication
  - Create Kubernetes namespaces for different environments (dev, staging, prod)
  - Write Kubernetes deployment and rollback scripts
  - Add Hylectrix Energy copyright headers to all Kubernetes manifests
  - _Requirements: 12.1, 12.5_

- [ ] 43. Build Helm charts for package management
  - Create Helm charts for the complete BaaS platform
  - Build parameterized templates for different environments
  - Implement Helm hooks for database migrations and initialization
  - Create values files for dev, staging, and production environments
  - Build dependency management for external services (PostgreSQL, Redis, ThingsBoard)
  - Implement Helm chart testing and validation
  - Create Helm chart repository and versioning strategy
  - Write Helm deployment documentation and procedures
  - Add Hylectrix Energy copyright headers to all Helm templates
  - _Requirements: 12.5_

- [ ] 44. Implement container orchestration and service mesh
  - Configure Kubernetes ingress controller (NGINX/Traefik) for load balancing
  - Implement service discovery and load balancing between microservices
  - Build circuit breaker patterns for service resilience
  - Create distributed tracing with Jaeger across containerized services
  - Implement centralized logging with ELK stack (Elasticsearch, Logstash, Kibana)
  - Build monitoring stack with Prometheus and Grafana for Kubernetes
  - Create alerting rules for container health and resource usage
  - Write container orchestration troubleshooting guides
  - Add Hylectrix Energy copyright headers to all configuration files
  - _Requirements: 12.4, 12.5_