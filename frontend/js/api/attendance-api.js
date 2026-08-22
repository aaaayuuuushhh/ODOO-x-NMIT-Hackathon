/**
 * DAYFLOW HRMS — Personal Attendance API Service
 */

const AttendanceAPI = {
  async getTodayAttendance() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/attendance/my-records?per_page=10");
      const items = (res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = items.find(r => r.date === todayStr);

      if (todayRec) {
        const formatTime = (ts) => {
          if (!ts) return null;
          try {
            return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
          } catch { return ts; }
        };
        const durationStr = todayRec.total_hours ? `${todayRec.total_hours} hrs` : (todayRec.check_in ? "In Progress" : "0h 0m");
        return {
          success: true,
          data: {
            isCheckedIn: !!todayRec.check_in && !todayRec.check_out,
            isCheckedOut: !!todayRec.check_out,
            checkInTime: formatTime(todayRec.check_in),
            checkOutTime: formatTime(todayRec.check_out),
            workingHours: durationStr,
            status: todayRec.status || (todayRec.check_out ? "Present" : "Checked In")
          }
        };
      } else {
        return {
          success: true,
          data: {
            isCheckedIn: false,
            isCheckedOut: false,
            checkInTime: null,
            checkOutTime: null,
            workingHours: "0h 0m",
            status: "Not Checked In"
          }
        };
      }
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.todayAttendance);
  },

  async checkIn() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/attendance/check-in", { method: "POST" });
      const rec = res.data;
      const formatTime = (ts) => {
        if (!ts) return null;
        try {
          return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch { return ts; }
      };
      return {
        success: true,
        data: {
          isCheckedIn: true,
          isCheckedOut: false,
          checkInTime: formatTime(rec.check_in),
          checkOutTime: null,
          workingHours: "In Progress",
          status: "Checked In"
        }
      };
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
      const res = await DayflowAPI.request("/attendance/check-out", { method: "POST" });
      const rec = res.data;
      const formatTime = (ts) => {
        if (!ts) return null;
        try {
          return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch { return ts; }
      };
      const durationStr = rec.total_hours ? `${rec.total_hours} hrs` : "8h 30m";
      return {
        success: true,
        data: {
          isCheckedIn: false,
          isCheckedOut: true,
          checkInTime: formatTime(rec.check_in),
          checkOutTime: formatTime(rec.check_out),
          workingHours: durationStr,
          status: rec.status || "Present"
        }
      };
    }

    const state = DayflowStore.loadState();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    // Calculate approximate duration
    let durationStr = "8h 45m";
    if (state.todayAttendance.checkInTime) {
      durationStr = "8h 30m";
    }

    state.todayAttendance.isCheckedIn = false;
    state.todayAttendance.isCheckedOut = true;
    state.todayAttendance.checkOutTime = timeStr;
    state.todayAttendance.workingHours = durationStr;
    state.todayAttendance.status = "Present";

    const todayDateStr = new Date().toISOString().split('T')[0];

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
      const res = await DayflowAPI.request(`/attendance/my-records?per_page=50`);
      const items = (res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
      const formatTime = (ts) => {
        if (!ts) return "—";
        try {
          return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch { return ts; }
      };
      let list = items.map(r => ({
        id: r.id,
        date: r.date,
        checkIn: formatTime(r.check_in),
        checkOut: formatTime(r.check_out),
        workingHours: r.total_hours ? `${r.total_hours} hrs` : (r.check_in ? "In Progress" : "0h 0m"),
        status: r.status || "Present"
      }));

      if (filter === "daily") {
        list = list.slice(0, 3);
      } else if (filter === "weekly") {
        list = list.slice(0, 7);
      }

      return { success: true, data: list };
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
