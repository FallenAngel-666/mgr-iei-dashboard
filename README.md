# MGR IEI STUDENTS CHAPTER

> Institutional Operations & Management Platform  
> **The Institution of Engineers (India) — Dr. M.G.R. Educational and Research Institute Student Chapter**  
> *Charter 1935 • Tamil Nadu State Centre • NAAC A+ Accredited University*

---

## 1. Project Description

**MGR IEI STUDENTS CHAPTER** is an institutional-grade web platform and real-time operations dashboard engineered for the office bearers, executive committee members, university staff coordinators, and faculty advisors of the IEI Student Chapter at Dr. M.G.R. Educational and Research Institute (Deemed to be University).

The platform digitizes:
- **Two-Level Institutional Work Approval Workflow:** First-level approval by Chapter Officers (Chairman, Vice-Chairman, Secretary, Joint Secretary) followed by final sign-off by the University Staff Coordinator/Admin.
- **My Works & Duration Tracking:** Individual task tracking with hours and minutes worked recording.
- **Chapter Community Work Stream:** Institutional feed with duration logging, photo evidence, and document attachments.
- **Weekly Submission Compliance:** Asia/Kolkata timezone-enforced weekly work restrictions with dynamic week calculation.
- **Students Work Analytics:** Aggregate hours, completion rates, and rankings for university governance.
- **Official Meetings & Event Attendance:** Strictly linked to scheduled meetings with automated circular broadcasting.
- **Enterprise Traffic Engine & Virtual Waiting Room:** High-capacity Redis sliding-window rate limiting, FIFO queueing, and load protection scaled for 1,500+ registered members.
- **Dual-Mode Backend Architecture:** Deployable on Hostinger Web Hosting (PHP 8.x + MySQL + NVMe Storage), Hostinger KVM VPS (Node.js + Express + Redis + MySQL + Socket.IO), or Firebase Cloud.

---

## 2. Technology Stack

### Frontend
- **Framework:** React 18.3 (Single Page Application via Vite 5)
- **Styling:** Tailwind CSS 3.4 with custom institutional Navy & Gold color tokens
- **Icons:** Lucide React
- **Document Generation:** jsPDF & jsPDF-AutoTable (Institutional PDF exports)
- **Client Routing:** Hash-based SPA routing with deep-link state preservation

### Backend & Real-Time APIs (Dual-Mode)
- **Node.js / Express Server:** Node.js 20+ LTS, Express 5, CORS, Helmet
- **Real-Time WebSockets:** Socket.IO 4 with per-user and per-IP connection limits
- **PHP 8 REST API:** Hostinger LiteSpeed/Apache REST backend with server-side RBAC
- **In-Memory Store:** Redis 7 (atomic sliding-window Lua scripts, FIFO sorted-set queue)

### Database & Storage
- **Primary Database:** MySQL 8.0+ / MariaDB 10.6+ (17 relational indexed tables)
- **Cloud Backend:** Google Cloud Firestore & Firebase Authentication (optional fallback)
- **Local / Hostinger Storage:** POSIX-compliant NVMe disk storage with script execution prevention (`.htaccess`)

---

## 3. Project Folder Structure

```
mgr-iei-platform/
├── .github/                      # GitHub Actions CI/CD workflows
│   └── workflows/deploy.yml
├── android/                      # Capacitor Android native project
├── database/                     # MySQL Database Schemas & Migrations
│   ├── schema.sql                # Complete 17-table MySQL schema
│   ├── seed.sql                  # Clean institutional configuration seed
│   ├── immutability_triggers.sql # MySQL engine-level audit immutability
│   └── verify.php                # Database connectivity & integrity validator
├── nginx/                        # Production Nginx reverse proxy configuration
│   └── mgr-iei.conf
├── public/                       # Static public assets & PHP 8 API
│   ├── api/                      # Hostinger PHP 8.x REST API endpoints
│   │   ├── auth.php              # Rate-limited login & session management
│   │   ├── bootstrap.php         # RBAC helper functions & session verification
│   │   ├── data.php              # Server-side collection authorization
│   │   ├── setup.php             # Atomic one-time Master Admin setup
│   │   └── verify.php            # Schema verification utility
│   ├── assets/                   # Institutional logos & photo gallery
│   └── .htaccess                 # LiteSpeed/Apache routing & security headers
├── server/                       # Node.js Enterprise Backend (Hostinger VPS)
│   ├── config/trafficConfig.js   # Rate limits & waiting room thresholds
│   ├── middleware/               # Rate limiters & waiting room guard
│   ├── routes/                   # Queue & Traffic management routes
│   ├── services/                 # Redis, MySQL pool, & Socket.IO engines
│   └── index.js                  # Express HTTP & WebSocket entry point
├── src/                          # React Frontend Application Source
│   ├── components/               # Modular UI components by domain
│   │   ├── admin/                # Traffic Management Dashboard
│   │   ├── analytics/            # Students Work Analytics
│   │   ├── approvals/            # Two-Level Review & Approval Workflow
│   │   ├── community/            # Community Work Updates & Duration
│   │   ├── tasks/                # My Works & Work Assignments
│   │   └── waiting-room/         # Virtual Waiting Room branded interface
│   ├── config/roles.js           # 11 institutional roles & permission matrix
│   ├── context/AuthContext.jsx   # Dual-mode authentication provider
│   ├── pages/                    # WelcomePage, LoginPage, DashboardPage
│   ├── services/                 # Firebase & Hostinger API abstraction
│   ├── App.jsx                   # Root application routing
│   └── main.jsx                  # Application entry point
├── systemd/                      # Linux systemd service unit
│   └── mgr-iei-backend.service
├── test/                         # Comprehensive Automated Test Suites
│   ├── verification-suite.js     # 71 institutional role & workflow tests
│   ├── hostinger-security-suite.mjs # 33 security & RBAC tests
│   ├── traffic-engine-suite.mjs  # 15 rate limiting & waiting room tests
│   └── load-testing-suite.mjs    # Concurrency benchmark (50 -> 1500 users)
├── .env.example                  # Frontend environment variables template
├── .env.vps.example              # Hostinger VPS backend environment template
├── .gitignore                    # Excludes binaries, credentials, node_modules
├── package.json                  # NPM dependencies and scripts
└── vite.config.js                # Vite build pipeline configuration
```

---

## 4. Installation & Setup Instructions

### Prerequisites
- **Node.js:** v20.x or v22.x LTS ([Download Node.js](https://nodejs.org/))
- **NPM:** v10.x+ (bundled with Node.js)
- **Git:** v2.30+ ([Download Git](https://git-scm.com/))
- **MySQL:** v8.0+ or MariaDB 10.6+ (for local database testing)
- **Redis:** v7.0+ (optional for local rate limiting; automatic in-memory fallback enabled)

### Step 1: Clone the Repository
```bash
git clone https://github.com/FallenAngel-666/mgr-iei-dashboard.git
cd mgr-iei-dashboard
```

### Step 2: Install Dependencies
```bash
npm install
```

---

## 5. Development Server Commands

### Start Frontend Development Server
```bash
npm run dev
```
Opens Vite development server at `http://localhost:5173`.

### Start Enterprise Node.js Backend Server
```bash
npm run start:server
```
Runs Express & Socket.IO server on `http://localhost:3000`.

---

## 6. Testing & Quality Verification

Run the full automated test suite (**119 tests, 100% pass requirement**):
```bash
npm test
```

Run specialized test suites:
```bash
# 1. Institutional Roles, Workflows, & Approval Hierarchy (71 Tests)
node test/verification-suite.js

# 2. Hostinger Security, RBAC, & Database Integrity (33 Tests)
npm run test:security

# 3. Redis Rate Limiting & Virtual Waiting Room (15 Tests)
npm run test:traffic

# 4. VPS Concurrency Benchmark (50 -> 1,500 Concurrent Users)
npm run test:load
```

---

## 7. Production Build Commands

Compile optimized production assets:
```bash
npm run build
```
Generates production bundle in `dist/` with chunk splitting, gzip compression, and sub-resource integrity.

To preview production build locally:
```bash
npm run preview
```

To build for Hostinger Web Hosting:
```bash
npm run build:hostinger
```
Packages all frontend assets, PHP 8 APIs, database schemas, and `.htaccess` into `hostinger-deploy-package.zip`.

---

## 8. Environment Variable Configuration

Create your local environment configuration:
```bash
cp .env.example .env.local
```

### Frontend Configuration (`.env.local` / `.env.production`)
| Variable | Description | Default |
|---|---|---|
| `VITE_BACKEND_MODE` | Set to `hostinger` or `firebase` | `hostinger` |
| `VITE_API_BASE_URL` | Base path for REST API endpoints | `/api` |
| `VITE_APP_URL` | Fully qualified domain URL (no trailing slash) | Auto-detected |
| `VITE_ENABLE_ERROR_LOGGING` | Enable client audit logging | `true` |

### VPS Backend Configuration (`.env` on Hostinger VPS)
Reference [.env.vps.example](file:///.env.vps.example) for setting up:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `APP_SECRET`, `WAITING_ROOM_SECRET`
- `MAX_ACTIVE_SESSIONS` (Default: 350 for 2 vCPU / 8 GB RAM)

---

## 9. Firebase Configuration (Optional Cloud Mode)

When running on Firebase Cloud:
1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Email/Password** authentication in Firebase Auth.
3. Deploy Firestore and Storage security rules:
   ```bash
   npm run deploy:rules
   ```
4. Populate Firebase credentials in `.env.local` using the template in `.env.example`.

---

## 10. Backend Deployment Requirements

### Runtime Requirements
- **Hostinger KVM 2 VPS:** 2 vCPU, 8 GB RAM, 100 GB NVMe (or equivalent Linux server).
- **Process Manager:** `systemd` (service unit provided in `systemd/mgr-iei-backend.service`).
- **Reverse Proxy:** Nginx with SSL, HTTP/2, WebSocket proxying, and client upload limits (`nginx/mgr-iei.conf`).

---

## 11. Hostinger Deployment Instructions

### Deployment Option A: Hostinger Web Hosting (Shared / Cloud / LiteSpeed)
1. In Hostinger hPanel, create a MySQL database and user.
2. Open **phpMyAdmin**, import `database/schema.sql`, then import `database/seed.sql`.
3. Upload and extract `hostinger-deploy-package.zip` into `public_html/`.
4. Copy `api/config.example.php` to `api/config.php` and configure database credentials and `APP_SECRET`.
5. Visit `https://yourdomain.com/api/setup.php` to complete atomic Master Administrator initialization.
6. Access the dashboard at `https://yourdomain.com/#/login`.

### Deployment Option B: Hostinger KVM 2 VPS (Node.js + Redis + MySQL)
Follow the complete step-by-step walkthrough in:  
[HOSTINGER_VPS_DEPLOYMENT_GUIDE.md](file:///HOSTINGER_VPS_DEPLOYMENT_GUIDE.md)

---

## 12. Important Security Considerations

1. **Zero Credentials in Git:**  
   Plaintext passwords, private certificates, service accounts, and `.env` files are strictly excluded via `.gitignore`. Never commit credentials to GitHub.
2. **Account Brute-Force Defense:**  
   Login is rate-limited to 5 failed attempts per account per 15 minutes with exponential progressive backoff. Accounts are never permanently locked to prevent denial-of-service.
3. **Session Revocation:**  
   Logging out immediately revokes bearer tokens in the server-side database (`iei_revoked_tokens`) and destroys sessions.
4. **Append-Only Immutability:**  
   `system_audit_logs` records cannot be updated or deleted by any user or API endpoint.
5. **Upload Protection:**  
   Uploaded files are restricted to 15 MB, verified using MIME magic bytes (`finfo`), and executed with script execution blocked (`php_flag engine off` in `uploads/.htaccess`).
6. **Confidential Directory Access:**  
   The Membership Directory is exclusively accessible to authorized personnel (Joint Secretary, Membership Directors, and Master Administrator).

---

## 13. Institutional Authority & Contacts

**Dr. M.G.R. Educational and Research Institute (Deemed to be University)**  
*Faculty Advisor:* Dr. Antony Xavier Bronson  
*Official Email:* [iei@drmgrdu.ac.in](mailto:iei@drmgrdu.ac.in)  
*Charter:* 1935 • Tamil Nadu State Centre
