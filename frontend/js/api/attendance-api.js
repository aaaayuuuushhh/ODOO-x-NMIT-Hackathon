/**
 * DAYFLOW HRMS — Personal Attendance API Service
 */

const AttendanceAPI = {
  async getTodayAttendance() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/attendance/today");
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.todayAttendance);
  },

  async checkIn() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/attendance/check-in", { method: "POST" });
    }

    const state = DayflowStore.loadState();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    state.todayAttendance.isCheckedIn = true;
    state.todayAttendance.isCheckedOut = false;
    state.todayAttendance.checkInTime = timeStr;
    state.todayAttendance.checkOutTime = null;
    state.todayAttendance.status = "Checked In";
    state.todayAttendance.workingHours = "In Progress";

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: "Attendance Checked In",
      desc: `Check-in logged today at ${timeStr}`,
      time: "Just now",
      icon: "clock",
      type: "attendance"
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(state.todayAttendance);
  },

  async checkOut() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/attendance/check-out", { method: "POST" });
    }

    const state = DayflowStore.loadState();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    // Calculate approximate duration
    let durationStr = "8h 45m";
    if (state.todayAttendance.checkInTime) {
      // Mock calculation preview
      durationStr = "8h 30m";
    }

    state.todayAttendance.isCheckedIn = false;
    state.todayAttendance.isCheckedOut = true;
    state.todayAttendance.checkOutTime = timeStr;
    state.todayAttendance.workingHours = durationStr;
    state.todayAttendance.status = "Present";

    const todayDateStr = new Date().toISOString().split('T')[0];

    // Push into attendance history records if not present today
    const existingIndex = state.attendanceRecords.findIndex(r => r.date === todayDateStr);
    const newRecord = {
      id: `ATT-${Date.now()}`,
      date: todayDateStr,
      checkIn: state.todayAttendance.checkInTime || "09:00 AM",
      checkOut: timeStr,
      workingHours: durationStr,
      status: "Present"
    };

    if (existingIndex >= 0) {
      state.attendanceRecords[existingIndex] = newRecord;
    } else {
      state.attendanceRecords.unshift(newRecord);
    }

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: "Attendance Checked Out",
      desc: `Check-out logged at ${timeStr} (Duration: ${durationStr})`,
      time: "Just now",
      icon: "check-circle",
      type: "attendance"
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(state.todayAttendance);
  },

  async getAttendanceHistory(filter = "all") {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request(`/attendance/history?filter=${filter}`);
    }

    const state = DayflowStore.loadState();
    let list = [...state.attendanceRecords];

    if (filter === "daily") {
      list = list.slice(0, 3);
    } else if (filter === "weekly") {
      list = list.slice(0, 7);
    }

    return DayflowAPI.mockResponse(list);
  }
};

window.AttendanceAPI = AttendanceAPI;
