/**
 * DAYFLOW / DEMURE HRMS — Organization-wide Attendance Controller
 * Aligned 1:1 with Screen 3 of HR Reference Image (My Attendance)
 */

let currentHRView = "daily";

document.addEventListener("DOMContentLoaded", () => {
  initHRAttendance();
});

function initHRAttendance() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Organization Attendance";

  renderOrgAttendanceTable();
  renderWeeklyChart();
}

function renderOrgAttendanceTable() {
  const state = DayflowStore.loadState();
  const records = state.organizationAttendance || [];
  const tbody = document.getElementById("hr-att-tbody");

  if (!tbody) return;

  if (records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-xs text-slate-400">No attendance logs.</td></tr>`;
    return;
  }

  tbody.innerHTML = records.map(r => {
    let badgeClass = "badge-present";
    if (r.status === "Absent") badgeClass = "badge-absent";
    if (r.status === "Sick Leave") badgeClass = "badge-leave";

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
        <td class="py-3.5 px-4 flex items-center gap-3">
          <img src="${r.avatar}" alt="${r.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20">
          <span class="font-extrabold text-slate-900">${r.name}</span>
        </td>
        <td class="py-3.5 px-4"><span class="${badgeClass}">${r.status}</span></td>
        <td class="py-3.5 px-4 font-bold text-emerald-600">${r.workHours}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-600">${r.punchIn}</td>
      </tr>
    `;
  }).join('');
}

function renderWeeklyChart() {
  const chartEl = document.getElementById("hr-att-weekly-bars");
  if (!chartEl) return;

  const heights = [30, 80, 45, 95, 60];
  chartEl.innerHTML = heights.map((h, i) => `
    <div class="flex-1 flex flex-col items-center gap-1 group">
      <div class="w-full bg-[#181920] rounded-t-sm hover:bg-emerald-500 transition-colors relative" style="height: ${h}px;"></div>
      <span class="text-[9px] font-bold text-slate-400">${i + 1}</span>
    </div>
  `).join('');
}
