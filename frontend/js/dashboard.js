/**
 * DAYFLOW HRMS — Employee Dashboard Controller (Dayflow Design Aligned)
 */

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
});

async function initDashboard() {
  await renderMetricsRow();
  await renderAttendanceChart();
  await renderQuickActions();
}

async function renderMetricsRow() {
  const leaveRes = await LeaveAPI.getLeaveBalance();
  const leave = leaveRes.data || {};

  const attRes = await AttendanceAPI.getTodayAttendance();
  const todayAtt = attRes.data || {};

  let totalAvail = 0;
  if (leave.paidLeave) {
    totalAvail = (leave.paidLeave.available || 0) + (leave.sickLeave ? leave.sickLeave.available || 0 : 0);
  } else {
    totalAvail = (leave.annual || 0) + (leave.sick || 0) + (leave.casual || 0);
  }

  const scheduleValEl = document.getElementById("dash-val-schedule");
  const leaveValEl = document.getElementById("dash-val-leave");
  const payValEl = document.getElementById("dash-val-pay");

  if (scheduleValEl) {
    scheduleValEl.textContent = todayAtt.workingHours && todayAtt.workingHours !== "0h 0m" 
      ? todayAtt.workingHours 
      : (todayAtt.isCheckedIn ? "Shift Active" : "Not Checked In");
  }

  if (leaveValEl) {
    leaveValEl.textContent = `${totalAvail} Days`;
  }

  if (payValEl) {
    payValEl.textContent = "Sep 17th";
  }
}

async function renderQuickActions() {
  const attRes = await AttendanceAPI.getTodayAttendance();
  const today = attRes.data;

  const clockBtnContainer = document.getElementById("dash-clock-btn-container");
  if (!clockBtnContainer) return;

  if (!today.isCheckedIn && !today.isCheckedOut) {
    clockBtnContainer.innerHTML = `
      <button onclick="handleDashboardClockIn()" class="w-full btn-clock-in py-3 px-4 flex items-center justify-center gap-2 text-sm shadow-md">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <span>Clock-in (Shift Start)</span>
      </button>
    `;
  } else if (today.isCheckedIn && !today.isCheckedOut) {
    clockBtnContainer.innerHTML = `
      <button onclick="handleDashboardClockOut()" class="w-full btn-clock-out py-3 px-4 flex items-center justify-center gap-2 text-sm shadow-md">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
        <span>Clock Out (${today.checkInTime})</span>
      </button>
    `;
  } else {
    clockBtnContainer.innerHTML = `
      <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs font-bold text-emerald-800">
        Today's shift completed (${today.workingHours}). Checked out at ${today.checkOutTime}.
      </div>
    `;
  }
}

async function renderAttendanceChart() {
  const chartEl = document.getElementById("dash-bar-chart-bars");
  if (!chartEl) return;

  // Generate 21 realistic bar heights representing 1000 per daily hours
  const heights = [45, 60, 30, 80, 95, 40, 70, 85, 90, 50, 65, 75, 40, 85, 90, 55, 70, 80, 95, 60, 85];
  
  chartEl.innerHTML = heights.map((h, idx) => `
    <div class="bar-col group" style="height: ${h}%;" title="Day ${idx + 1}: ${Math.round(h * 0.1)}h logged">
      <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-md z-20 whitespace-nowrap">
        ${Math.round(h * 0.1)}h
      </div>
    </div>
  `).join('');
}

async function handleDashboardClockIn() {
  await AttendanceAPI.checkIn();
  showToast("Clocked in successfully! Workday started.", "success", "Clock-in Confirmed");
  await renderMetricsRow();
  await renderQuickActions();
}

async function handleDashboardClockOut() {
  await AttendanceAPI.checkOut();
  showToast("Clocked out successfully! Working duration saved.", "success", "Clock-out Confirmed");
  await renderMetricsRow();
  await renderQuickActions();
}

window.handleDashboardClockIn = handleDashboardClockIn;
window.handleDashboardClockOut = handleDashboardClockOut;
