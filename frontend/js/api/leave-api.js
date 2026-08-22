/**
 * DAYFLOW HRMS — Leave Application API Service
 */

const LeaveAPI = {
  async getLeaveBalance() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/leave/my-requests?per_page=50");
      const items = (res.data && res.data.requests) ? res.data.requests : ((res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []));
      let usedAnnual = 0, usedSick = 0, usedCasual = 0;
      items.forEach(r => {
        if (r.status === 'APPROVED') {
          if (r.leave_type === 'PAID') usedAnnual += r.days_count;
          else if (r.leave_type === 'SICK') usedSick += r.days_count;
          else if (r.leave_type === 'CASUAL') usedCasual += r.days_count;
        }
      });
      return {
        success: true,
        data: {
          annual: Math.max(0, 18 - usedAnnual),
          sick: Math.max(0, 10 - usedSick),
          casual: Math.max(0, 7 - usedCasual),
          unpaid: 0
        }
      };
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.leaveBalance);
  },

  async getLeaveHistory() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/leave/my-requests?per_page=50");
      const items = (res.data && res.data.requests) ? res.data.requests : ((res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []));
      const reverseTypeMap = {
        "PAID": "Annual Leave",
        "CASUAL": "Casual Leave",
        "SICK": "Sick Leave",
        "UNPAID": "Unpaid Leave"
      };
      const list = items.map(r => ({
        id: r.id,
        type: reverseTypeMap[r.leave_type] || r.leave_type,
        startDate: r.start_date,
        endDate: r.end_date,
        days: r.days_count,
        reason: r.reason,
        status: r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1).toLowerCase()) : "Pending",
        appliedOn: r.created_at ? r.created_at.split('T')[0] : ""
      }));
      return { success: true, data: list };
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.leaveRequests);
  },

  async submitLeaveRequest(payload) {
    if (!API_CONFIG.USE_MOCK) {
      const typeMap = {
        "Annual Leave": "PAID",
        "Casual Leave": "CASUAL",
        "Sick Leave": "SICK",
        "Unpaid Leave": "UNPAID"
      };
      const leave_type = typeMap[payload.type] || "PAID";
      const res = await DayflowAPI.request("/leave/apply", {
        method: "POST",
        body: {
          leave_type,
          start_date: payload.startDate,
          end_date: payload.endDate,
          reason: payload.reason
        }
      });
      const r = res.data;
      const formatted = {
        id: r.id,
        type: payload.type || r.leave_type,
        startDate: r.start_date,
        endDate: r.end_date,
        days: r.days_count,
        reason: r.reason,
        status: r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1).toLowerCase()) : "Pending",
        appliedOn: r.created_at ? r.created_at.split('T')[0] : new Date().toISOString().split('T')[0]
      };
      return { success: true, data: formatted };
    }

    const { type, startDate, endDate, days, reason } = payload;

    // Validation
    if (!type) return DayflowAPI.mockResponse(null, true, "Please select a leave type.");
    if (!startDate || !endDate) return DayflowAPI.mockResponse(null, true, "Please select valid start and end dates.");
    if (new Date(endDate) < new Date(startDate)) return DayflowAPI.mockResponse(null, true, "End date cannot be prior to start date.");
    if (!days || days <= 0) return DayflowAPI.mockResponse(null, true, "Invalid leave duration calculation.");
    if (!reason || reason.trim().length < 5) return DayflowAPI.mockResponse(null, true, "Please provide a reason of at least 5 characters.");

    const state = DayflowStore.loadState();

    const newRequest = {
      id: `LR-2026-00${state.leaveRequests.length + 1}`,
      type,
      startDate,
      endDate,
      days: parseInt(days, 10),
      reason: reason.trim(),
      status: "Pending",
      appliedOn: new Date().toISOString().split('T')[0]
    };

    state.leaveRequests.unshift(newRequest);

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: "Leave Request Submitted",
      desc: `Submitted ${days} day(s) ${type} (${startDate} to ${endDate})`,
      time: "Just now",
      icon: "paper-plane",
      type: "leave"
    });

    // Add notification
    state.notifications.unshift({
      id: Date.now(),
      title: "Leave Request Pending",
      message: `Your ${type} application (${startDate} - ${endDate}) has been submitted for HR review.`,
      time: "Just now",
      read: false
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(newRequest);
  },

  async getAllLeaveRequests() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/leave/requests?per_page=100");
      const items = (res.data && res.data.requests) ? res.data.requests : ((res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []));
      const reverseTypeMap = {
        "PAID": "Annual Leave",
        "CASUAL": "Casual Leave",
        "SICK": "Sick Leave",
        "UNPAID": "Unpaid Leave"
      };
      const list = items.map(r => ({
        id: r.id,
        name: r.employee_name || (r.employee ? `${r.employee.first_name} ${r.employee.last_name}` : "Employee"),
        employeeId: r.employee_code || (r.employee ? r.employee.employee_id : "EMP"),
        avatar: (r.employee && r.employee.profile_picture) ? r.employee.profile_picture : "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
        type: reverseTypeMap[r.leave_type] || r.leave_type,
        startDate: r.start_date,
        endDate: r.end_date,
        days: r.days_count,
        reason: r.reason,
        status: r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1).toLowerCase()) : "Pending",
        hrComment: r.review_comment || ""
      }));
      return { success: true, data: list };
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.leaveRequests || []);
  },

  async reviewLeaveRequest(leaveId, action, comment) {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request(`/leave/${leaveId}/review`, {
        method: "POST",
        body: { action: action.toUpperCase(), comment }
      });
      return { success: true, data: res.data };
    }
    return DayflowAPI.mockResponse({ reviewed: true });
  }
};

window.LeaveAPI = LeaveAPI;
