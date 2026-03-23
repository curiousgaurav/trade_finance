# Trade Finance Blockchain Explorer (Team C)

This project provides a transparent, tamper-evident platform for tracking trade finance artifacts (Letters of Credit, Invoices, Shipping Documents) using a blockchain-inspired ledger, risk analytics, and external trade data feeds (UNCTAD, WTO, BIS).

---

## 🏗️ Project Architecture

- **Frontend**: React (Vite) + Lucide Icons + Recharts
- **Backend**: FastAPI (Python) + SQLAlchemy (PostgreSQL)
- **Database**: PostgreSQL (Relational)
- **Auth**: JWT (JSON Web Tokens) with role-based access (Admin, User, Auditor)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0+
- **Python**: v3.9.0+
- **PostgreSQL**: v14+

### Backend Setup
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. Create `.env` with `DATABASE_URL=postgresql://user:pass@localhost:5432/trade_finance`
6. `psql -d trade_finance -f milestone4_db_setup.sql`
7. `python seed_data.py` (to add 10+ samples of everything)
8. `python -m uvicorn app.main:app --reload`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

---

## 📊 Complete Database Schema

### 🛡️ Core Tables

#### 1. `users` (Identity Management)
- `id` (INT, PK): System ID
- `name` (VARCHAR): Full name
- `email` (VARCHAR, Unique): Login credential
- `password` (VARCHAR): Hashed string
- `role` (VARCHAR): `admin`, `user`, `auditor`
- `organization_id` (INT, FK): Links to an organization

#### 2. `organizations` (Global Trade Entities)
- `id` (INT, PK): System ID
- `name` (VARCHAR): Entity name
- `type` (VARCHAR): `Bank`, `Exporter`, `Importer`, `Carrier`, etc.
- `country` (VARCHAR): ISO Country code

#### 3. `trade_transactions` (Trade Flows)
- `id` (INT, PK): System ID
- `buyer_id` (INT, FK): References `users`
- `seller_id` (INT, FK): References `users`
- `amount` (NUMERIC): Value of the trade
- `currency` (VARCHAR): ISO Currency code (USD, EUR, etc.)
- `status` (VARCHAR): `pending`, `in_progress`, `completed`, `disputed`

#### 4. `documents` (Evidence Layer)
- `id` (INT, PK): System ID
- `owner_id` (INT, FK): References `users`
- `doc_type` (ENUM): `LOC`, `INVOICE`, `BILL_OF_LADING`, `PO`, `COO`, `INSURANCE_CERT`
- `doc_number` (VARCHAR): Document reference number
- `hash` (VARCHAR): SHA-256 binary integrity fingerprint
- `transaction_id` (INT, FK): Links to a trade transaction

#### 5. `ledger_entries` (Immutable Audit Trail)
- `id` (INT, PK): System ID
- `document_id` (INT, FK): References `documents`
- `action` (ENUM): `ISSUED`, `SHIPPED`, `RECEIVED`, `PAID`, `CANCELLED`, `VERIFIED`
- `actor_id` (INT, FK): References `users`
- `entry_metadata` (JSON): Dynamic event data
- `created_at` (DATETIME): Ledger timestamp

#### 6. `risk_scores` (Post-Trade Analysis)
- `id` (INT, PK): System ID
- `user_id` (INT, FK): References `users`
- `score` (NUMERIC): 0.00 to 100.00 risk rating
- `rationale` (TEXT): Explanation for the score

#### 7. `audit_logs` (Privileged Action Tracking)
- `id` (INT, PK): System ID
- `admin_id` (INT, FK): References `users` (Admin)
- `action` (VARCHAR): Description of change
- `target_type` (VARCHAR): Affected module (e.g., `user`)
- `target_id` (INT): ID of the affected record

---

### 🔍 Indexes & Views

#### Indexes
- `idx_risk_scores_user_id`: Faster risk lookups for specific users.
- `idx_audit_logs_timestamp`: Efficient audit trail chronological ordering.
- `idx_mv_daily_dashboard_metrics_day`: Unique date-based index for materialized dashboard data.

#### Analytics Views
- **`v_trade_volume_by_org`**: A summary view aggregating total completed volume and count per organization per month.
- **`mv_daily_dashboard_metrics` (Materialized)**: A high-performance view that caches daily transaction counts and sums for the system dashboard.

---

## 🔑 Key Roles

- **Admin**: Full visibility into **Analytics & Risk**, User/Org management, and Audit Logs.
- **User**: Standard trade flow permissions (Transactions, Document uploads).
- **Auditor**: Permissions to verify document hashes and monitor **System Integrity Checks**.
