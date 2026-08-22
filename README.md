# 🏢 Dayflow — Human Resource Management System

> **Every workday, perfectly aligned.**

A modern web-based **Human Resource Management System (HRMS)** that centralizes employee management, attendance, leave management, payroll visibility, and HR workflows into one role-based platform.

Built as a **hackathon project** by a team of four, with separate Employee and HR/Admin experiences.

---

## 🔗 Project Links

🔗 **Live App** · 🔌 **API Docs** · 📦 **This Repo**

> Links will be added after deployment.

---

## 🧰 Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-REST_API-000000?style=flat-square&logo=flask&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Git](https://img.shields.io/badge/Git-Version_Control-F05032?style=flat-square&logo=git&logoColor=white)

---

## 🎯 What is Dayflow?

Dayflow is designed to replace disconnected and manual HR processes with a centralized digital platform.

The system provides:

- 🔐 Role-based authentication
- 👥 Employee management
- ⏱️ Attendance tracking
- 📝 Leave application and approval
- 💰 Payroll and salary visibility
- 🔔 Notifications
- 📊 HR reports and analytics
- 📄 Employee document management

Employees get a self-service workspace, while HR/Admin users get organization-wide management and approval capabilities.

---

# 📸 Screenshots

## Employee Dashboard

<img width="1600" height="901" alt="employedashboard" src="https://github.com/user-attachments/assets/424c9384-accd-4fa8-a915-ea60b3f20378" />


## Employee Profile
<img width="1600" height="899" alt="employeprofile" src="https://github.com/user-attachments/assets/97662389-1c3a-4bd8-b648-95f5647e7d87" />


## Employee Attendanc
<img width="1600" height="898" alt="attendance" src="https://github.com/user-attachments/assets/933f1580-afa8-4476-b72d-3ed11fac180d" />


## Employee Leave
<img width="1600" height="889" alt="leave" src="https://github.com/user-attachments/assets/1af1ab1f-72a6-4564-bdc3-df0a26e3de15" />


## HR Dashboard

<img width="1599" height="995" alt="hr" src="https://github.com/user-attachments/assets/6dab8c2e-22ff-4865-b424-b987a86a50e7" />


## HR Employee Management

<img width="1600" height="757" alt="profile" src="https://github.com/user-attachments/assets/8dc9ae4d-f756-4622-8617-2d6c545f0f1c" />


## HR Attendance

<img width="1600" height="762" alt="att" src="https://github.com/user-attachments/assets/26a91535-688b-45e5-b183-57bc5cb4b8c1" />


## HR Leave Approval

<img width="1600" height="752" alt="lea" src="https://github.com/user-attachments/assets/8ebff7c2-e343-43a2-96db-09ee921847a3" />
<img width="474" height="487" alt="le" src="https://github.com/user-attachments/assets/247284b7-f122-4f0d-ad72-841fe54e61ad" />



---

# 👤 Employee Experience

Employees have access to their own self-service workspace.

### Employee Dashboard

The Employee Dashboard provides quick access to:

- Today's attendance
- Leave information
- Payroll visibility
- Recent activity
- Personal attendance analytics
- Quick actions

### Attendance

Employees can:

- Check in
- Check out
- View their attendance
- View attendance history
- View working hours
- See attendance status

Attendance statuses include:

`Present` · `Absent` · `Half-day` · `Leave`

### Leave

Employees can:

- Apply for leave
- Select leave type
- Select start and end dates
- Add a reason/remark
- Track submitted requests

Supported leave types:

`Paid Leave` · `Sick Leave` · `Unpaid Leave`

Request statuses:

`Pending` · `Approved` · `Rejected`

### Profile

Employees can view:

- Personal details
- Job details
- Salary structure
- Documents
- Profile picture

Employees can edit permitted profile information such as contact details and profile picture.

---

# 🧑‍💼 HR / Admin Experience

HR/Admin users have organization-wide visibility and management capabilities.

### HR Dashboard

The HR dashboard provides an overview of:

- Total employees
- Attendance
- Leave requests
- Payroll
- HR activity
- Alerts
- Reports

### Employee Management

HR can:

- View employee list
- Search employees
- Filter employees
- Open employee profiles
- Manage employee information
- Switch between employees

### Attendance Management

HR can view attendance records across employees and review:

- Check-in
- Check-out
- Working hours
- Attendance status
- Attendance history

### Leave Approval

HR can:

- View pending requests
- Review leave details
- Approve requests
- Reject requests
- Add comments

### Payroll

HR can:

- View employee payroll
- View salary structures
- Update salary structures
- Review deductions and allowances

---

# 🔄 Core Workflow

```text
                    DAYFLOW
                       │
                       ▼
                 Landing Page
                       │
              ┌────────┴────────┐
              ▼                 ▼
        Employee Login       HR Login
              │                 │
              ▼                 ▼
       Employee Dashboard    HR Dashboard
              │                 │
       ┌──────┼──────┐    ┌─────┼─────────────┐
       ▼      ▼      ▼    ▼     ▼       ▼      ▼
    Profile Attendance Leave Employees Attendance Leave
              │      │          │       │       │
              └──────┘          └───────┴───────┘
                       │
                       ▼
                    Payroll
```

---

# 🏗️ System Architecture

Dayflow follows a frontend-independent REST architecture.

```text
┌─────────────────────────────┐
│          FRONTEND           │
│    HTML + CSS + JS +        │
│       Tailwind CSS          │
└──────────────┬──────────────┘
               │
               │ REST / JSON
               ▼
┌─────────────────────────────┐
│          BACKEND            │
│       Python + Flask        │
│        REST API             │
└──────────────┬──────────────┘
               │
               │ SQLAlchemy
               ▼
┌─────────────────────────────┐
│          DATABASE           │
│         PostgreSQL          │
└─────────────────────────────┘
```

The frontend is being developed as a multi-page application, while the backend exposes versioned REST endpoints for future integration.

---

# 📁 Project Structure

```text
DAYFLOW/
│
├── frontend/
│   ├── pages/
│   │   ├── landing.html
│   │   ├── hr-login.html
│   │   ├── employee-login.html
│   │   ├── employee-dashboard.html
│   │   ├── employee-attendance.html
│   │   ├── employee-profile.html
│   │   ├── employee-leave.html
│   │   ├── hr-dashboard.html
│   │   ├── hr-employees.html
│   │   ├── hr-attendance.html
│   │   ├── hr-leave.html
│   │   ├── hr-payroll.html
│   │   ├── hr-reports.html
│   │   ├── hr-notifications.html
│   │   └── hr-settings.html
│   │
│   ├── css/
│   ├── js/
│   └── assets/
│
├── backend/
│   ├── app/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── schemas/
│   └── tests/
│
├── database/
│   ├── schema/
│   ├── migrations/
│   └── seed/
│
├── docs/
│   ├── screenshots/
│   ├── architecture/
│   └── requirements/
│
├── README.md
└── .gitignore
```

---

# 🗃️ Main Database Entities

The planned database contains entities for:

```text
Users
Employees
Attendance
Leave Requests
Salary Structures
Payroll Records
Notifications
Documents
```

The database is designed to maintain relationships between users, employees and their HR records.

---

# 🔐 Security

Dayflow is designed with security and role separation in mind.

- Role-based access
- Protected HR functions
- Employee data isolation
- Secure authentication
- Password hashing
- JWT-based API authentication
- No plaintext password storage
- Protected payroll information

Production authentication and authorization will be enforced by the Flask backend.

---

# 📱 Responsive Design

The application is designed to work across:

- 💻 Desktop
- 💻 Laptop
- 📱 Tablet
- 📱 Mobile

The UI uses responsive layouts while maintaining the Dayflow design language across Employee and HR experiences.

---

# 👨‍💻 Team

| Member | Role | Responsibility |
|---|---|---|
| **Aayush** | Frontend Lead | Frontend architecture, UI/UX, Employee & HR frontend integration |
| **Manas** | Frontend Developer | Frontend implementation and UI components |
| **Souvik** | Database Manager | PostgreSQL, schema, relationships and data integrity |
| **Saswata** | Backend Developer | Flask REST API, authentication and business logic |

---

# 🚧 Project Status

**Hackathon Development — In Progress**

### Foundation

- [x] Requirements analysis
- [x] Product workflow
- [x] Team responsibilities
- [x] Frontend technology selection
- [x] Backend architecture
- [ ] Final UI implementation
- [ ] Backend implementation
- [ ] Database implementation
- [ ] Frontend/backend integration
- [ ] Testing
- [ ] Deployment
- [ ] Final demo

### Employee

- [ ] Landing page
- [ ] Employee login
- [ ] Employee dashboard
- [ ] Employee attendance
- [ ] Employee profile
- [ ] Employee leave
- [ ] Employee payroll
- [ ] Employee notifications

### HR / Admin

- [ ] HR login
- [ ] HR dashboard
- [ ] Employee management
- [ ] Organization attendance
- [ ] Leave approval
- [ ] Payroll management
- [ ] Reports
- [ ] Notifications
- [ ] Settings

---

# 🛠️ Development Workflow

The team follows a modular workflow:

```text
Plan
  ↓
Design
  ↓
Implement
  ↓
Test
  ↓
Commit
  ↓
Push
  ↓
Review
  ↓
Integrate
```

Each major module is developed independently and then integrated into the main project.

---

# 📌 Current MVP

The first working version focuses on:

```text
Authentication
      ↓
Employee Dashboard
      ↓
Employee Profile
      ↓
Attendance
      ↓
Leave Management
      ↓
HR Employee Management
      ↓
HR Leave Approval
      ↓
Payroll
```

Additional reporting and notification functionality will be integrated as development progresses.

---

# 📚 Documentation

Project documentation includes:

- Product Requirements Document
- Backend Architecture
- Database Design
- API Specification
- Frontend Architecture
- Testing Documentation
- Deployment Documentation

---

# 🏆 Hackathon Goal

> Build a **complete, connected HRMS**, not just a collection of static pages.

The final Dayflow prototype should demonstrate a complete flow from authentication to employee operations, HR management, approvals, payroll and reporting.

---

## 📄 License

This project is developed as a hackathon project by the **Dayflow Team**.

---

<p align="center">
  <b>DAYFLOW</b><br>
  Every workday, perfectly aligned.
</p>
