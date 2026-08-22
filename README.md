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

* Sign Up
* Sign In
* Email verification
* Role-based authentication
* Protected routes
* Secure password handling

### 👤 Employee Management

* Employee profiles
* Personal information
* Job information
* Profile picture
* Employee documents
* Salary structure visibility

### ⏱️ Attendance Management

* Employee check-in
* Employee check-out
* Daily attendance
* Weekly attendance
* Attendance status:

  * Present
  * Absent
  * Half-day
  * Leave

### 📝 Leave Management

Employees can:

* Select leave type
* Choose start and end dates
* Add remarks
* Submit leave requests
* Track request status

Supported leave types:

* Paid Leave
* Sick Leave
* Unpaid Leave

Leave request statuses:

* Pending
* Approved
* Rejected

HR/Admin users can review, approve, reject, and comment on requests.

### 💰 Payroll & Salary

Employees:

* View their salary/payroll information
* Access salary details in read-only mode

Admin/HR:

* View employee payroll
* Update salary structures
* Maintain payroll information

### 🔔 Notifications

Planned notification support for:

* Leave requests
* Leave approvals
* Leave rejections
* Attendance alerts
* HR-related updates

### 📊 Reports & Analytics

Planned reporting capabilities for HR/Admin users, including attendance and payroll-related reports.

---

## 🏗️ System Architecture

Dayflow follows a layered architecture:

```text
                ┌──────────────────────┐
                │      Frontend        │
                │   Web Application    │
                └──────────┬───────────┘
                           │
                           │ REST / JSON
                           ▼
                ┌──────────────────────┐
                │       Backend        │
                │   Flask REST API     │
                └──────────┬───────────┘
                           │
                           │ SQLAlchemy
                           ▼
                ┌──────────────────────┐
                │      Database        │
                │     PostgreSQL       │
                └──────────────────────┘
```

The backend is planned as a frontend-independent REST API using Flask, SQLAlchemy and PostgreSQL.

---

## 🛠️ Technology Stack

### Frontend

* HTML / CSS / JavaScript
* Frontend framework/components as finalized by the team

### Backend

* Python
* Flask
* REST API
* SQLAlchemy
* JWT Authentication
* Marshmallow
* Flask-CORS

### Database

* PostgreSQL

### Development & Tools

* Git
* GitHub
* VS Code
* Postman
* Swagger / OpenAPI
* Docker

The backend architecture document specifies Python 3.12+, Flask, PostgreSQL, SQLAlchemy, JWT, Argon2id, Marshmallow, Flask-CORS, Pytest, Swagger/OpenAPI, Docker and related deployment tooling.

---

## 👨‍💻 Team

| Team Member | Role               | Responsibility                                                 |
| ----------- | ------------------ | -------------------------------------------------------------- |
| **Aayush**  | Frontend Lead      | UI/UX, frontend architecture, integration                      |
| **Manas**   | Frontend Developer | UI components, frontend implementation, responsive design      |
| **Souvik**  | Database Manager   | PostgreSQL, schema, relationships, queries, data integrity     |
| **Saswata** | Backend Developer  | Flask API, authentication, business logic, backend integration |

---

## 📁 Planned Project Structure

```text
DAYFLOW/
│
├── frontend/
│   ├── pages/
│   ├── components/
│   ├── styles/
│   ├── assets/
│   └── ...
│
├── backend/
│   ├── app/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── schemas/
│   ├── utils/
│   └── tests/
│
├── database/
│   ├── schema/
│   ├── migrations/
│   └── seed/
│
├── docs/
│   ├── PRD/
│   ├── architecture/
│   └── diagrams/
│
├── .gitignore
├── README.md
└── ...
```

The proposed backend structure includes separate models, schemas, routes, services, utilities, error handlers, migrations, tests, and deployment configuration.

---

## 🔄 Main User Flows

### Employee Login

```text
Open Dayflow
      ↓
Sign In
      ↓
Enter Email + Password
      ↓
Validate Credentials
      ↓
Employee Dashboard
      ↓
Access Employee Features
```

### Employee Leave Request

```text
Employee Dashboard
      ↓
Leave Requests
      ↓
Apply for Leave
      ↓
Select Leave Type
      ↓
Select Date Range
      ↓
Add Remarks
      ↓
Submit
      ↓
Pending
      ↓
HR Review
      ↓
Approved / Rejected
      ↓
Employee Record Updated
```

### Attendance

```text
Employee Dashboard
      ↓
Attendance
      ↓
Check In
      ↓
Workday
      ↓
Check Out
      ↓
Attendance Record Updated
```

### HR Leave Approval

```text
HR Dashboard
      ↓
Leave Requests
      ↓
Select Employee Request
      ↓
Review Details
      ↓
Approve / Reject
      ↓
Optional Comment
      ↓
Employee Record Updated
```

These flows follow the documented Dayflow product workflow.

---

## 🔒 Security Requirements

Dayflow is designed with security as a core requirement.

* Secure authentication
* Passwords must not be stored in plaintext
* Role-based authorization
* Employee data isolation
* Protected payroll information
* Restricted administrative functions

---

## 📱 Responsive Design

The application should support:

* Desktop
* Laptop
* Tablet
* Mobile browsers

---

## 📌 Project Status

### Current Stage

**🚧 Hackathon Development**

### Progress

* [x] Requirements analysis
* [x] Product planning
* [x] System workflow planning
* [x] Team responsibilities defined
* [ ] Frontend setup
* [ ] Backend setup
* [ ] Database setup
* [ ] Authentication
* [ ] Employee management
* [ ] Attendance
* [ ] Leave management
* [ ] Payroll
* [ ] Notifications
* [ ] Reports
* [ ] Frontend-backend integration
* [ ] Testing
* [ ] Deployment
* [ ] Final demo preparation

---

## 📈 Development Strategy

The project will be developed incrementally and pushed to GitHub regularly.

### Development Cycle

```text
Plan
 ↓
Implement
 ↓
Test
 ↓
Integrate
 ↓
Commit
 ↓
Push to GitHub
 ↓
Repeat
```

Team members should keep their work organized and communicate API/database changes before integration.

---

## 🤝 Contribution Guidelines

Each team member should:

1. Work on their assigned module.
2. Create meaningful commits.
3. Pull the latest changes before starting major work.
4. Test changes before pushing.
5. Avoid directly modifying another member's module without communication.
6. Clearly describe completed work in commits.

### Suggested Commit Format

```text
feat: add employee dashboard
feat: implement leave API
fix: resolve attendance validation
db: create employee table
ui: improve login page
docs: update README
```

---

## 📋 MVP Scope

The MVP focuses on:

### Phase 1 — Authentication

* Sign Up
* Sign In
* Email verification
* Role selection
* Role-based access

### Phase 2 — Employee Management

* Employee profile
* Profile editing

### Phase 3 — Attendance

* Check-in
* Check-out
* Attendance records
* Attendance views

### Phase 4 — Leave Management

* Leave application
* Leave history
* HR approval/rejection

### Phase 5 — Payroll

* Salary visibility
* Payroll management

Additional features such as notifications and reports can be integrated as development progresses.

---

## 🏆 Hackathon Objective

Build a functional, connected, and user-friendly HRMS rather than a collection of disconnected pages.

The final application should demonstrate a complete working flow:

```text
User Authentication
        ↓
Role Detection
        ↓
Employee / HR Dashboard
        ↓
Data Creation / Updates
        ↓
Backend Processing
        ↓
Database Persistence
        ↓
HR Review / Approval
        ↓
Updated Employee Interface
```

---

## 📚 Documentation

Project documentation will be maintained in the `/docs` directory as development progresses.

Documentation will include:

* Product Requirements Document
* Application Workflow
* Backend Architecture
* Database Design
* API Documentation
* Testing Documentation
* Deployment Documentation

---

## 📄 License

This project is developed as a hackathon project by the Dayflow team.
