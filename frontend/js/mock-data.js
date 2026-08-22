/**
 * DAYFLOW HRMS — Centralized Mock Data Store & Persistence Engine
 * Complete organization seed data matching 6-screen HR reference image.
 */

const DEFAULT_MOCK_DATA = {
  // Current active HR Officer
  hrUser: {
    id: "EMP-002",
    name: "Meera Nair",
    email: "souvikkhaitan@gmail.com",
    role: "HR Lead & Administrator",
    department: "Human Resources",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
  },

  // Active selected employee ID for HR viewing/editing
  selectedEmployeeId: "EMP-004",

  // Organization Employees List
  employees: [
    {
      id: "EMP-003",
      name: "Aayush Sharma",
      email: "aayush.sharma@dayflow.demo",
      phone: "+91 98765 43210",
      address: "123 Innovation Tech Park, Indiranagar, Bengaluru, KA 560038",
      department: "Engineering & Technology",
      designation: "Frontend Lead",
      joiningDate: "2026-07-01",
      employmentType: "Full-Time Permanent",
      status: "Present",
      leaveStatus: "Active Work",
      reportingManager: "Vikram Malhotra",
      profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      salary: {
        basic: 45000,
        hra: 22500,
        da: 12500,
        deductions: 5400,
        bonuses: 3400,
        gross: 83400,
        net: 78000
      },
      documents: [
        { id: "DOC101", name: "Aadhaar_National_ID.pdf", type: "Identity Proof", uploadDate: "2026-07-02", status: "Verified" },
        { id: "DOC102", name: "Employment_Contract.pdf", type: "Contract", uploadDate: "2026-07-01", status: "Verified" }
      ],
      onboarding: [
        { id: "OB1", label: "Complete tasks employee", done: true },
        { id: "OB2", label: "Pending tasks tack", done: true },
        { id: "OB3", label: "Complete tasks package", done: true },
        { id: "OB4", label: "Terminary tasks acomrriste", done: false },
        { id: "OB5", label: "Pending eschoed vaid", done: false }
      ]
    },
    {
      id: "EMP-004",
      name: "Alex Morgan",
      email: "alex.morgan@dayflow.demo",
      phone: "+1 (555) 234-5678",
      address: "450 Silicon Avenue, San Francisco, CA 94107",
      department: "Product & Design",
      designation: "Senior UI/UX Specialist",
      joiningDate: "2026-05-15",
      employmentType: "Full-Time Permanent",
      status: "Present",
      leaveStatus: "Active Work",
      reportingManager: "Sarah Jenkins",
      profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
      salary: {
        basic: 85000,
        hra: 64000,
        da: 13000,
        deductions: 500,
        bonuses: 300,
        gross: 162300,
        net: 161800
      },
      documents: [
        { id: "DOC201", name: "Offer_Letter.pdf", type: "Offer Letter", uploadDate: "2026-05-10", status: "Verified" },
        { id: "DOC202", name: "ID_Proof.pdf", type: "ID Proof", uploadDate: "2026-05-11", status: "Verified" }
      ],
      onboarding: [
        { id: "OB1", label: "Complete tasks employee", done: true },
        { id: "OB2", label: "Pending tasks tack", done: true },
        { id: "OB3", label: "Complete tasks package", done: true },
        { id: "OB4", label: "Terminary tasks acomrriste", done: false },
        { id: "OB5", label: "Pending eschoed vaid", done: false }
      ]
    },
    {
      id: "EMP003",
      name: "Manas Sunflower",
      email: "manas@dayflow.demo",
      phone: "+91 98111 22334",
      address: "78 Electronic City, Bengaluru, KA",
      department: "Frontend Engineering",
      designation: "UI Engineer",
      joiningDate: "2026-06-10",
      employmentType: "Full-Time Permanent",
      status: "Absent",
      leaveStatus: "Absent Today",
      reportingManager: "Aayush Sharma",
      profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      salary: {
        basic: 50000,
        hra: 25000,
        da: 10000,
        deductions: 3000,
        bonuses: 2000,
        gross: 85000,
        net: 82000
      },
      documents: [
        { id: "DOC301", name: "Degree_Certificate.pdf", type: "Academic", uploadDate: "2026-06-12", status: "Verified" }
      ],
      onboarding: [
        { id: "OB1", label: "Complete tasks employee", done: true },
        { id: "OB2", label: "Pending tasks tack", done: true },
        { id: "OB3", label: "Complete tasks package", done: false }
      ]
    },
    {
      id: "EMP004",
      name: "Souvik Backend",
      email: "souvik@dayflow.demo",
      phone: "+91 97222 33445",
      address: "12 Lake Road, Kolkata, WB",
      department: "Database Architecture",
      designation: "PostgreSQL Database Admin",
      joiningDate: "2026-06-01",
      employmentType: "Full-Time Permanent",
      status: "Sick Leave",
      leaveStatus: "On Sick Leave",
      reportingManager: "Meera Nair",
      profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      salary: {
        basic: 60000,
        hra: 30000,
        da: 12000,
        deductions: 4000,
        bonuses: 2500,
        gross: 102000,
        net: 98000
      },
      documents: [
        { id: "DOC401", name: "PostgreSQL_Cert.pdf", type: "Certification", uploadDate: "2026-06-02", status: "Verified" }
      ],
      onboarding: [
        { id: "OB1", label: "Complete tasks employee", done: true },
        { id: "OB2", label: "Pending tasks tack", done: true }
      ]
    },
    {
      id: "EMP005",
      name: "Saswata Flask",
      email: "saswata@dayflow.demo",
      phone: "+91 96333 44556",
      address: "99 Salt Lake Sector V, Kolkata, WB",
      department: "Backend Engineering",
      designation: "Python Flask REST API Developer",
      joiningDate: "2026-06-05",
      employmentType: "Full-Time Permanent",
      status: "Present",
      leaveStatus: "Active Work",
      reportingManager: "Meera Nair",
      profilePicture: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
      salary: {
        basic: 58000,
        hra: 29000,
        da: 11000,
        deductions: 3500,
        bonuses: 2000,
        gross: 98000,
        net: 94500
      },
      documents: [
        { id: "DOC501", name: "Python_Cert.pdf", type: "Certification", uploadDate: "2026-06-06", status: "Verified" }
      ],
      onboarding: [
        { id: "OB1", label: "Complete tasks employee", done: true },
        { id: "OB2", label: "Pending tasks tack", done: true }
      ]
    }
  ],

  // Today's Single Employee Quick Attendance (for EMP001/Employee View)
  todayAttendance: {
    date: new Date().toISOString().split('T')[0],
    isCheckedIn: true,
    isCheckedOut: false,
    checkInTime: "09:13 AM",
    checkOutTime: null,
    workingHours: "4h 30m",
    status: "Present"
  },

  // Organization-wide Attendance Records (Matching Screen 3 of HR Reference)
  organizationAttendance: [
    { id: "OATT01", employeeId: "EMP002", name: "Alex Morgan", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80", status: "Present", workHours: "08:00 AM", punchIn: "09:13 AM" },
    { id: "OATT02", employeeId: "EMP003", name: "Manas Sunflower", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80", status: "Absent", workHours: "00:00 AM", punchIn: "00:00 AM" },
    { id: "OATT03", employeeId: "EMP004", name: "Souvik Backend", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80", status: "Sick Leave", workHours: "00:00 AM", punchIn: "09:13 AM" },
    { id: "OATT04", employeeId: "EMP005", name: "Saswata Flask", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80", status: "Present", workHours: "08:00 AM", punchIn: "09:12 AM" },
    { id: "OATT05", employeeId: "EMP001", name: "Aayush Sharma", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80", status: "Present", workHours: "08:00 AM", punchIn: "09:13 AM" }
  ],

  // Employee Personal Attendance History
  attendanceRecords: [
    { id: "ATT001", date: "2026-08-21", checkIn: "09:15 AM", checkOut: "06:30 PM", workingHours: "9h 15m", status: "Present" },
    { id: "ATT002", date: "2026-08-20", checkIn: "09:02 AM", checkOut: "06:15 PM", workingHours: "9h 13m", status: "Present" },
    { id: "ATT003", date: "2026-08-19", checkIn: "09:30 AM", checkOut: "06:00 PM", workingHours: "8h 30m", status: "Present" },
    { id: "ATT004", date: "2026-08-18", checkIn: "10:15 AM", checkOut: "02:30 PM", workingHours: "4h 15m", status: "Half-day" },
    { id: "ATT005", date: "2026-08-17", checkIn: "09:05 AM", checkOut: "06:10 PM", workingHours: "9h 05m", status: "Present" }
  ],

  // Leave Balances for EMP001
  leaveBalance: {
    paidLeave: { total: 18, used: 3, available: 15 },
    sickLeave: { total: 10, used: 1, available: 9 },
    unpaidLeave: { total: 12, used: 0, available: 12 }
  },

  // Leave Requests Log (Matching Screen 4 of HR Reference)
  leaveRequests: [
    {
      id: "LR-2026-003",
      employeeId: "EMP002",
      name: "Alex Morgan",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
      type: "Paid Leave",
      startDate: "2026-09-05",
      endDate: "2026-09-08",
      days: 4,
      reason: "Family event in hometown and travel requirement.",
      remark: "Classes pending",
      status: "Pending",
      appliedOn: "2026-08-20"
    },
    {
      id: "LR-2026-002",
      employeeId: "EMP003",
      name: "Manas Sunflower",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      type: "Sick Leave",
      startDate: "2026-08-14",
      endDate: "2026-08-14",
      days: 1,
      reason: "Severe fever and medical doctor consultation.",
      remark: "Medical note submitted",
      status: "Approved",
      appliedOn: "2026-08-13"
    },
    {
      id: "LR-2026-001",
      employeeId: "EMP004",
      name: "Souvik Backend",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      type: "Unpaid Leave",
      startDate: "2026-07-24",
      endDate: "2026-07-25",
      days: 2,
      reason: "Personal urgent work.",
      remark: "Classes loading",
      status: "Approved",
      appliedOn: "2026-07-20"
    }
  ],

  // Recent HR Activities
  activities: [
    { id: 1, title: "Aayush checked in at 09:13 AM", desc: "Logged shift attendance stamp", time: "10 mins ago", icon: "clock", type: "attendance" },
    { id: 2, title: "Manas submitted a leave request", desc: "1-day Sick Leave request submitted for review", time: "2 hours ago", icon: "paper-plane", type: "leave" },
    { id: 3, title: "Souvik profile updated", desc: "Updated contact phone and address", time: "Yesterday", icon: "user-edit", type: "profile" },
    { id: 4, title: "Saswata's leave request approved", desc: "Approved by HR Lead Meera Nair", time: "Aug 14, 2026", icon: "check-circle", type: "approved" }
  ],

  // HR Alerts & Notifications
  notifications: [
    { id: 101, title: "Recent Alerts - 58%", message: "Raw time punch logs generated hours alert for 5 employees.", time: "10 mins ago", read: false, type: "warning" },
    { id: 102, title: "Recent Alerts - 32%", message: "Missing check-out detected for Manas Sunflower yesterday.", time: "2 hours ago", read: false, type: "alert" },
    { id: 103, title: "Leave Request Pending Review", message: "Alex Morgan applied for 4 days Paid Leave (Sep 5 - Sep 8).", time: "3 hours ago", read: false, type: "info" }
  ]
};

const STORAGE_KEY = "DAYFLOW_APP_DATA_V2";

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  let state;
  if (!raw) {
    state = JSON.parse(JSON.stringify(DEFAULT_MOCK_DATA));
  } else {
    try {
      state = JSON.parse(raw);
    } catch (e) {
      console.error("Failed to parse Dayflow local storage, resetting to default.", e);
      state = JSON.parse(JSON.stringify(DEFAULT_MOCK_DATA));
    }
  }

  // Ensure currentEmployee is always populated
  if (!state.currentEmployee && state.employees && state.employees.length > 0) {
    const emp = state.employees[0];
    state.currentEmployee = {
      ...emp,
      salaryStructure: {
        basicSalary: emp.salary ? emp.salary.basic : 45000,
        hra: emp.salary ? emp.salary.hra : 22500,
        specialAllowance: emp.salary ? emp.salary.da : 12500,
        conveyanceAllowance: 3000,
        pfDeduction: emp.salary ? emp.salary.deductions : 5400,
        taxDeduction: 4200,
        grossSalary: emp.salary ? emp.salary.gross : 83400,
        netSalary: emp.salary ? emp.salary.net : 78000
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  return state;
}

function saveState(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return loadState();
}

window.DayflowStore = {
  loadState,
  saveState,
  resetState,
  DEFAULT_MOCK_DATA
};
