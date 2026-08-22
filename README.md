# DAYFLOW

### Every workday, perfectly aligned.

**Dayflow** is a web-based Human Resource Management System (HRMS) designed to digitize and centralize everyday HR operations such as employee management, attendance tracking, leave management, payroll visibility, and HR approval workflows.

The platform provides separate role-based experiences for **Employees** and **Admin / HR Officers**.

---

## 🚀 Project Overview

Organizations often manage employee information, attendance, leave requests, salary details, and approvals through disconnected or manual processes. This can make HR operations difficult to organize and increases administrative effort.

Dayflow aims to solve this through a **centralized, role-based web application** that gives employees self-service access while providing HR/Admin users with centralized management capabilities.

### Core Workflow

```text
Authentication
      ↓
Employee Management
      ↓
Attendance
      ↓
Leave Management
      ↓
Payroll
```

---

## ⚡ Quickstart Guide (Backend)

### 1. Environment Setup
```bash
python -m venv .venv
# On Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Environment Variables
Copy `.env.example` to `.env` and configure your database string:
```bash
cp .env.example .env
```

### 4. Running the Server & DB Sync
```bash
python run.py
```

API will be accessible at: `http://localhost:5000/api/v1`

- Health check: `GET http://localhost:5000/api/v1/health`
- Sync status: `GET http://localhost:5000/api/v1/db/sync-status`

### 5. Database CLI Commands
```bash
flask --app run.py db-status
flask --app run.py db-sync
flask --app run.py db-seed
```

### 6. Running Automated Tests
```bash
pytest
```

---

## 🏗️ Architecture Overview

```text
backend/
├── app/
│   ├── __init__.py           # Application Factory & Auto DB Sync
│   ├── commands.py           # CLI commands (db-sync, db-seed, db-status)
│   ├── config.py             # Multi-environment Config
│   ├── extensions.py         # DB, Migrate, JWT, CORS
│   ├── common/               # Errors, Responses, Decorators
│   ├── models/               # SQLAlchemy Data Models (User, Employee, etc.)
│   ├── services/             # Database Synchronization & Seed Service
│   └── routes.py             # System & API routes
├── database/                 # Schema & Seed SQL scripts
├── tests/                    # Pytest Automated Test Suite
├── .env.example              # Environment variables template
├── requirements.txt          # Dependencies
├── config.py                 # Root config import
└── run.py                    # Server Entry Point
```

---

## 🎯 Project Goals

* Secure user authentication
* Role-based access control
* Centralized employee information
* Digital attendance tracking
* Simplified leave application and approval
* Salary and payroll visibility
* HR/Admin management capabilities
* Dashboard-based access to important information
* Reduced dependency on manual HR processes

---

## 👥 User Roles

### Employee

Employees can:
* Access their profile
* View personal and job information
* View salary information
* Check attendance
* Check in and check out
* Apply for leave
* Track leave request status
* View payroll information
* Receive relevant alerts and activity updates

### Admin / HR Officer

Admin/HR users can:
* Manage employees
* View employee information
* Monitor attendance
* Manage leave requests
* Approve or reject leave
* Manage salary structures
* View payroll information
* Monitor HR activities

---

## ✨ Core Features

### 🔐 Authentication & Authorization
* Sign Up / Sign In
* Role-based authentication (`EMPLOYEE`, `HR`, `ADMIN`)
* Protected routes via JWT
* Secure password hashing

### 👤 Employee Management
* Employee profiles & details
* Profile picture & documents
* Salary structure visibility

### ⏱️ Attendance Management
* Employee check-in / check-out
* Daily & weekly attendance
* Status: Present, Absent, Half-day, Leave
* Total hours calculation

### 📝 Leave Management
* Paid, Sick, and Unpaid leave types
* Pending, Approved, and Rejected statuses
* HR approval & comments workflow

### 💰 Payroll & Salary
* Salary structure & payslip visibility
* Monthly payroll records

---

## 👨‍💻 Team

| Team Member | Role | Responsibility |
| ----------- | ---- | -------------- |
| **Aayush** | Frontend Lead | UI/UX, frontend architecture, integration |
| **Manas** | Frontend Developer | UI components, frontend implementation |
| **Souvik** | Database Manager | PostgreSQL, schema, relationships |
| **Saswata** | Backend Developer | Flask API, authentication, business logic |

---

## 📄 License

This project is developed for the NMIT Hackathon by Team Dayflow.
