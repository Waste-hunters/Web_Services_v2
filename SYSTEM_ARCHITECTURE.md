# Wastenet - System Architecture & Role Allocation

> **Note (December 2026):** the district role and `/district` portal were removed. Collection
> companies are private: they add their own customers (households and businesses), bill them monthly
> and confirm their payments in the collector portal. See `docs/PORTAL_PAGES.md` for the current pages.

## Project Overview
**Wastenet** is an AI-powered waste intelligence platform designed for businesses in Rwanda and East Africa. The system provides waste identification, tracking, compliance reporting, and a marketplace for waste trading.

---

## System Roles & Portal Architecture

### 1. **Admin Role** (`/admin`)
**Purpose:** System-wide administration and management

**Portal Features:**
- **Dashboard** (`/admin`)
  - System overview with total users, active companies, district portals
  - Total bin areas and system alerts monitoring
  - Quick actions for user and area management

- **User Management** (`/admin/users`)
  - View and manage all system users (Admin, District, Company, Driver roles)
  - Create new district users and companies
  - Auto-generate passwords for new users
  - Filter by role, search by name/email
  - View user details, status (active/inactive/suspended)
  - Track user creation date

- **Company Management** (`/admin/companies`)
  - Manage waste collection companies
  - View company details including waste types handled
  - Filter by district and waste type
  - Track company verification status
  - View company performance stats (collections, drivers)
  - Deactivate companies
  - Update company information

- **Bin Area Management** (`/admin/areas`)
  - Create, update, and delete bin collection areas
  - Organize by district and sector
  - Set area status (active/inactive)
  - Track total areas across regions

- **Bins Management** (`/admin/bins`)
  - Manage individual waste bins

- **System Settings** (`/admin/settings`)
  - System configuration and preferences

---

### 2. **Company Role** (`/company`)
**Purpose:** Waste collection company operations

**Portal Features:**
- **Dashboard** (`/company`)
  - Real-time waste collection metrics
  - Total waste collected (in tons)
  - Active drivers tracking
  - Pending collections counter
  - On-time delivery rate
  - Visual waste map with regional selection
  - Waste hotspots identification
  - Driver assignment management
  - Collection status breakdown (completed, in-progress, pending)
  - Waste analytics charts

- **Collections Management** (`/company/collections`)
  - Track all waste collection operations
  - Monitor collection status and scheduling
  - View collection history

- **Driver Management** (`/company/drivers`)
  - Manage driver assignments
  - Track driver availability and routes
  - Monitor driver performance

- **Route Management** (`/company/routes`)
  - Optimize collection routes
  - Plan efficient waste pickup schedules
  - Route visualization

---

### 3. **District (Sector) Role** (`/district`)
**Purpose:** Sector-level waste management and payment tracking

**Portal Features:**
- **Dashboard** (`/district`)
  - Registered payers overview
  - Payment tracking (paid, overdue, partial)
  - Monthly collection statistics
  - Total revenue collected (in RWF)
  - Payment rate monitoring
  - Outstanding balance tracking
  - Recent payers list with payment status
  - Overdue payers alert system

- **Payer Management** (`/district/payers`)
  - Register residents and businesses
  - Record payments
  - Track payment balances
  - Zone-based organization
  - Payment history tracking

- **Collections Tracking** (`/district/collections`)
  - Link waste pickups to payers
  - Verify payment before collection
  - Track collection completion

- **Reports** (`/district/reports`)
  - Export payment summaries
  - Generate collection logs
  - Sector-level analytics

- **Notifications** (`/district/notifications`)
  - Payment reminders
  - Overdue alerts
  - System notifications
  - Unread notification counter

- **Settings** (`/district/settings`)
  - Sector configuration

---

### 4. **Buyer Role** (`/buyer`)
**Purpose:** Waste marketplace buyer operations

**Portal Features:**
- **Dashboard** (`/buyer`)
  - Verified sellers overview
  - Available waste types catalog
  - Estimated monthly volume across sellers
  - Pending inquiries tracker
  - Top sellers by volume ranking
  - Marketplace workflow guide

- **Browse Sellers** (`/buyer/companies`)
  - Search waste selling companies
  - Filter by material type
  - View seller profiles and verification status
  - Check estimated volumes and pricing
  - View seller location (district/sector)

- **Inquiry Management** (`/buyer/inquiries`)
  - Submit purchase inquiries to sellers
  - Track inquiry status (pending, responded, confirmed)
  - Negotiate terms and pickup schedules
  - Manage active transactions

---

### 5. **Organization Role** (`/organization`)
**Purpose:** Hotels, hospitals, factories, offices managing their waste

**Portal Features:**
- **Dashboard** (`/organization`)
  - Monthly waste generation tracking (in kg)
  - Recyclable share percentage
  - Revenue from waste sales
  - REMA compliance score
  - Recent waste activity log
  - Waste composition snapshot

- **Analytics** (`/organization/analytics`)
  - Detailed waste visualization by type
  - Daily and monthly waste trends
  - Waste stream analysis (plastic, organic, paper, etc.)
  - Performance insights

- **Sell Waste** (`/organization/sell`)
  - List waste materials for sale
  - Set pricing and estimated volumes
  - Specify waste types available

- **My Listings** (`/organization/listings`)
  - Manage active waste listings
  - Track listing status
  - View buyer inquiries

- **Compliance** (`/organization/compliance`)
  - Automated REMA compliance reports
  - Environmental regulation tracking
  - Waste reporting automation

- **Settings** (`/organization/settings`)
  - Organization profile management

---

### 6. **Developer Role** (`/developer`)
**Purpose:** AI model monitoring and API management

**Portal Features:**
- **AI Analytics** (`/developer`)
  - AI model performance metrics
  - Waste classification accuracy

- **Model Logs** (`/developer/logs`)
  - AI classification logs
  - Model training history
  - Error tracking

- **API Status** (`/developer/api`)
  - API health monitoring
  - System status dashboard
  - Integration management

---

## Key Features Across Roles

### Common Features:
- **Authentication System** (`/auth`)
  - Login (`/auth/login`)
  - Registration (`/auth/register`)
  - Change Password (`/auth/change-password`)

- **Sidebar Navigation**
  - Role-specific menu items
  - Quick access to main features
  - Profile information display
  - Logout functionality

- **Responsive Dashboard Design**
  - Stats cards with real-time metrics
  - Visual charts and graphs
  - Color-coded status indicators
  - Interactive data tables

### Technology Stack:
- **Frontend:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Maps:** Google Maps API
- **Icons:** Lucide React

### Role Hierarchy:
```
Admin (Highest authority)
  ├── District/Sector Users
  ├── Company Users
  └── Organization Users

Buyer (Independent marketplace role)

Developer (System monitoring)
```

---

## Data Flow:

1. **Admin** creates users and manages system configuration
2. **Companies** collect waste and manage drivers/routes
3. **Districts** manage payers and track payments for their sectors
4. **Organizations** generate waste data and can sell waste
5. **Buyers** browse and purchase waste from organizations
6. **Developers** monitor AI performance and system health

---

## Compliance & Reporting:
- REMA (Rwanda Environment Management Authority) compliance tracking
- Automated waste reporting
- Payment tracking and reconciliation
- Collection verification and logging

---

*Generated: November 10, 2026*
*Wastenet - Know your waste, grow your value.*
