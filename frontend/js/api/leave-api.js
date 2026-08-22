/**
 * DAYFLOW HRMS — Leave Application API Service
 */

const LeaveAPI = {
  async getLeaveBalance() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/leaves/balance");
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.leaveBalance);
  },

  async getLeaveHistory() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/leaves/history");
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.leaveRequests);
  },

  async submitLeaveRequest(payload) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/leaves/apply", {
        method: "POST",
        body: payload
      });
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
  }
};

window.LeaveAPI = LeaveAPI;
