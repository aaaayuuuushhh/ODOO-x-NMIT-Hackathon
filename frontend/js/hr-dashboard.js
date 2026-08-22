/**
 * DAYFLOW / DEMURE HRMS — HR Overview Dashboard Controller
 */

document.addEventListener("DOMContentLoaded", () => {
  initHRDashboard();
});

async function initHRDashboard() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "HR Overview Dashboard";

  await renderSummaryCards();
  await renderWeekHoursChart();
  await renderRecentAlerts();
}

async function renderSummaryCards() {
  const state = DayflowStore.loadState();
  const employees = state.employees || [];
  const leaves = state.leaveRequests || [];
  const attendance = state.organizationAttendance || [];

  const totalCount = employees.length;
  const presentCount = attendance.filter(a => a.status === "Present").length;
  const absentCount = attendance.filter(a => a.status === "Absent").length;
  const leaveCount = attendance.filter(a => a.status === "Sick Leave" || a.status === "Leave").length;
  const pendingCount = leaves.filter(l => l.status === "Pending").length;

  const elTotal = document.getElementById("hr-dash-total-emp");
  const elPresent = document.getElementById("hr-dash-present");
  const elAbsent = document.getElementById("hr-dash-absent");
  const elLeave = document.getElementById("hr-dash-leave");
  const elPending = document.getElementById("hr-dash-pending");

  if (elTotal) elTotal.textContent = `${totalCount} Members`;
  if (elPresent) elPresent.textContent = `${presentCount} Present`;
  if (elAbsent) elAbsent.textContent = `${absentCount} Absent`;
  if (elLeave) elLeave.textContent = `${leaveCount} On Leave`;
  if (elPending) elPending.textContent = `${pendingCount} Pending`;
}

async function renderWeekHoursChart() {
  const chartEl = document.getElementById("hr-dash-week-bars");
  if (!chartEl) return;

  const heights = [40, 75, 90, 60, 85, 45, 70];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  chartEl.innerHTML = heights.map((h, i) => `
    <div class="flex-1 flex flex-col items-center gap-1 group">
      <div class="w-full bg-[#181920] rounded-t-md hover:bg-emerald-500 transition-colors relative" style="height: ${h}px;">
        <div class="hidden group-hover:block absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-md z-20 whitespace-nowrap">
          ${Math.round(h * 1.5)}h
        </div>
      </div>
      <span class="text-[9px] font-bold text-slate-400">${days[i]}</span>
    </div>
  `).join('');
}

async function renderRecentAlerts() {
  const state = DayflowStore.loadState();
  const notifications = state.notifications || [];
  const container = document.getElementById("hr-dash-alerts-list");

  if (!container) return;

  if (notifications.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400 italic">No critical alerts logged.</p>`;
    return;
  }

  container.innerHTML = notifications.slice(0, 4).map(n => `
    <div class="p-3 rounded-2xl ${n.type === 'danger' || n.type === 'alert' ? 'bg-rose-50 border border-rose-100 text-rose-950' : 'bg-amber-50 border border-amber-100 text-amber-950'} flex items-start gap-2.5 transition-all">
      <svg class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      <div class="flex-1 min-w-0">
        <h5 class="text-xs font-bold truncate">${n.title}</h5>
        <p class="text-[11px] text-slate-600 mt-0.5">${n.message}</p>
        <span class="text-[9px] text-slate-400 mt-1 block">${n.time}</span>
      </div>
    </div>
  `).join('');
}
