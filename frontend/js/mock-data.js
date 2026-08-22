/**
 * DAYFLOW HRMS — Centralized Mock Data Store & Persistence Helper
 * Seed data for employee, attendance, leave requests, activities & notifications.
 */

const DEFAULT_MOCK_DATA = {
  currentEmployee: {
    id: "EMP001",
    name: "Aayush Sharma",
    email: "aayush.sharma@dayflow.demo",
    phone: "+91 98765 43210",
    address: "123 Innovation Tech Park, Indiranagar, Bengaluru, KA 560038",
    department: "Engineering & Technology",
    designation: "Frontend Software Developer",
    joiningDate: "2026-07-01",
    employmentType: "Full-Time Permanent",
    workLocation: "Bengaluru HQ (Hybrid)",
    reportingManager: "Vikram Malhotra (Engineering VP)",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    salaryStructure: {
      basicSalary: 45000,
      hra: 22500,
      specialAllowance: 12500,
      conveyanceAllowance: 3000,
      pfDeduction: 5400,
      taxDeduction: 4200,
      grossSalary: 83000,
      netSalary: 73400
    },
    documents: [
      { id: "DOC101", name: "Aadhaar_National_ID.pdf", type: "Identity Proof", uploadDate: "2026-07-02", status: "Verified", size: "1.8 MB" },
      { id: "DOC102", name: "Employment_Contract_Aayush.pdf", type: "Contract", uploadDate: "2026-07-01", status: "Verified", size: "2.4 MB" },
      { id: "DOC103", name: "Offer_Letter_Dayflow.pdf", type: "HR Document", uploadDate: "2026-06-25", status: "Verified", size: "1.1 MB" },
      { id: "DOC104", name: "Degree_Certificate_BE_CSE.pdf", type: "Academic", uploadDate: "2026-07-03", status: "Verified", size: "3.2 MB" }
    ]
  },

  hrUser: {
    id: "HR001",
    name: "Meera Nair",
    email: "hr.admin@dayflow.demo",
    role: "HR Lead & Administrator",
    department: "Human Resources"
  },

  todayAttendance: {
    date: new Date().toISOString().split('T')[0],
    isCheckedIn: false,
    isCheckedOut: false,
    checkInTime: null,
    checkOutTime: null,
    workingHours: "0h 0m",
    status: "Not Checked In" // 'Not Checked In', 'Checked In', 'Checked Out', 'Present', 'Half-day'
  },

  attendanceRecords: [
    { id: "ATT001", date: "2026-08-21", checkIn: "09:15 AM", checkOut: "06:30 PM", workingHours: "9h 15m", status: "Present" },
    { id: "ATT002", date: "2026-08-20", checkIn: "09:02 AM", checkOut: "06:15 PM", workingHours: "9h 13m", status: "Present" },
    { id: "ATT003", date: "2026-08-19", checkIn: "09:30 AM", checkOut: "06:00 PM", workingHours: "8h 30m", status: "Present" },
    { id: "ATT004", date: "2026-08-18", checkIn: "10:15 AM", checkOut: "02:30 PM", workingHours: "4h 15m", status: "Half-day" },
    { id: "ATT005", date: "2026-08-17", checkIn: "09:05 AM", checkOut: "06:10 PM", workingHours: "9h 05m", status: "Present" },
    { id: "ATT006", date: "2026-08-14", checkIn: "—", checkOut: "—", workingHours: "0h 0m", status: "Leave" },
    { id: "ATT007", date: "2026-08-13", checkIn: "09:10 AM", checkOut: "06:20 PM", workingHours: "9h 10m", status: "Present" }
  ],

  leaveBalance: {
    paidLeave: { total: 18, used: 3, available: 15 },
    sickLeave: { total: 10, used: 1, available: 9 },
    unpaidLeave: { total: 12, used: 0, available: 12 }
  },

  leaveRequests: [
    {
      id: "LR-2026-003",
      type: "Paid Leave",
      startDate: "2026-09-05",
      endDate: "2026-09-08",
      days: 4,
      reason: "Family event in hometown and travel requirement.",
      status: "Pending",
      appliedOn: "2026-08-20"
    },
    {
      id: "LR-2026-002",
      type: "Sick Leave",
      startDate: "2026-08-14",
      endDate: "2026-08-14",
      days: 1,
      reason: "Severe fever and medical doctor consultation.",
      status: "Approved",
      appliedOn: "2026-08-13"
    },
    {
      id: "LR-2026-001",
      type: "Paid Leave",
      startDate: "2026-07-24",
      endDate: "2026-07-25",
      days: 2,
      reason: "Personal urgent work.",
      status: "Approved",
      appliedOn: "2026-07-20"
    }
  ],

  activities: [
    { id: 1, title: "Leave Request Submitted", desc: "Submitted 4 days Paid Leave (05 Sep - 08 Sep)", time: "2 hours ago", icon: "paper-plane", type: "leave" },
    { id: 2, title: "Attendance Checked Out", desc: "Yesterday check-out recorded at 06:30 PM (9h 15m duration)", time: "Yesterday", icon: "clock", type: "attendance" },
    { id: 3, title: "Sick Leave Approved", desc: "1-day Sick Leave for Aug 14 approved by HR Admin", time: "Aug 14, 2026", icon: "check-circle", type: "approved" },
    { id: 4, title: "Profile Info Updated", desc: "Updated personal phone number & address details", time: "Aug 10, 2026", icon: "user-edit", type: "profile" }
  ],

  notifications: [
    { id: 101, title: "Leave Request Pending Review", message: "Your Paid Leave application for Sep 5 - Sep 8 is under HR review.", time: "10 mins ago", read: false },
    { id: 102, title: "Monthly Salary Slip Available", message: "July 2026 salary slip is available for view in Payroll section.", time: "2 days ago", read: true },
    { id: 103, title: "Attendance Confirmed", message: "Your attendance for Aug 21 was logged as Present.", time: "1 day ago", read: true }
  ]
};

const STORAGE_KEY = "DAYFLOW_APP_DATA_V1";

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveState(DEFAULT_MOCK_DATA);
    return JSON.parse(JSON.stringify(DEFAULT_MOCK_DATA));
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse Dayflow local storage, resetting to default.", e);
    saveState(DEFAULT_MOCK_DATA);
    return JSON.parse(JSON.stringify(DEFAULT_MOCK_DATA));
  }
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
