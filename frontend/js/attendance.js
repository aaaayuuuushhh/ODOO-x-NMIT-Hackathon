/**
 * DAYFLOW HRMS — Employee Attendance Module Controller (Demure Design Aligned)
 */

let currentFilter = "all";
let selectedCalendarDate = new Date().getDate();

document.addEventListener("DOMContentLoaded", () => {
  initAttendancePage();
});

async function initAttendancePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Employee Attendance";

  renderCalendarGrid();
  await renderTodayCard();
  await renderAttendanceHistory();
  setupFilterButtons();
}

function renderCalendarGrid() {
  const gridContainer = document.getElementById("att-calendar-grid");
  if (!gridContainer) return;

  const today = new Date();
  const currentMonth = today.toLocaleString('default', { month: 'long' });
  const currentYear = today.getFullYear();
  const todayDate = today.getDate();

  const monthYearHeader = document.getElementById("att-calendar-month-year");
  if (monthYearHeader) monthYearHeader.textContent = `${currentMonth} ${currentYear}`;

  const daysInMonth = 31;
  const daysHeader = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  let html = daysHeader.map(d => `<div class="text-center text-[11px] font-extrabold text-slate-400 py-2 uppercase tracking-wider">${d}</div>`).join('');

  // Offset trailing previous month days (27..31)
  for (let i = 0; i < 5; i++) {
    const prevDate = 27 + i;
    html += `
      <div class="min-h-[92px] p-3 rounded-2xl bg-[#121522]/30 border border-slate-800/30 text-slate-600 opacity-30 cursor-not-allowed">
        <span class="text-xs font-bold block">${prevDate}</span>
      </div>
    `;
  }

  // Active month days (1..31)
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === todayDate;
    const isSelected = d === selectedCalendarDate;

    // Shift data indicator pills inside date cells (matching Reference Image 1)
    let shiftBadgeHtml = "";
    if (d % 7 === 0 || d % 7 === 6) {
      shiftBadgeHtml = `<div class="mt-3 text-[9px] font-semibold text-slate-400/80 flex items-center gap-1.5"><span class="w-1 h-3 bg-slate-600 rounded-full"></span> Weekend</div>`;
    } else if (d === todayDate) {
      shiftBadgeHtml = `<div class="mt-3 text-[9px] font-bold text-sky-200 flex items-center gap-1.5"><span class="w-1.5 h-3 bg-sky-400 rounded-full animate-pulse"></span> Active Shift</div>`;
    } else if (d < todayDate) {
      shiftBadgeHtml = `<div class="mt-3 text-[9px] font-semibold text-sky-300 flex items-center gap-1.5"><span class="w-1.5 h-3 bg-sky-400 rounded-full"></span> Present 8.5h</div>`;
    } else if (d === 15 || d === 28) {
      shiftBadgeHtml = `<div class="mt-3 text-[9px] font-semibold text-amber-300 flex items-center gap-1.5"><span class="w-1.5 h-3 bg-amber-400 rounded-full"></span> Leave</div>`;
    } else {
      shiftBadgeHtml = `<div class="mt-3 text-[9px] font-semibold text-slate-300/80 flex items-center gap-1.5"><span class="w-1.5 h-3 bg-slate-500 rounded-full"></span> 09:00 - 18:00</div>`;
    }

    let cellStyle = "min-h-[92px] p-3 rounded-2xl border backdrop-blur-md transition-all cursor-pointer relative group flex flex-col justify-between ";

    if (isSelected) {
      // Light blue glass effect glowing card matching date 4 in Reference Image 1
      cellStyle += "bg-gradient-to-br from-sky-400/90 via-blue-500/90 to-indigo-600/90 border-sky-300/60 text-white shadow-lg shadow-sky-500/30 ring-2 ring-sky-400/50";
    } else if (isToday) {
      cellStyle += "bg-[#1c2336]/90 border-sky-400 text-sky-300 ring-1 ring-sky-400/50 hover:bg-[#232b42] shadow-md shadow-sky-500/10";
    } else {
      cellStyle += "bg-[#181e2e]/80 border-slate-700/60 text-slate-200 hover:bg-[#20283d] hover:border-slate-600 shadow-sm";
    }

    html += `
      <div onclick="selectCalendarDay(${d})" class="${cellStyle}">
        <div class="flex items-center justify-between">
          <span class="text-xs font-black px-1 py-0.5 rounded ${isSelected ? 'text-white' : 'text-slate-200'}">${d}</span>
          ${isToday && !isSelected ? `<span class="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>` : ''}
        </div>
        ${shiftBadgeHtml}
      </div>
    `;
  }

  gridContainer.innerHTML = html;
  renderAgendaSidePanel();
}

function renderAgendaSidePanel() {
  const agendaContainer = document.getElementById("att-agenda-side-panel");
  if (!agendaContainer) return;

  const date = selectedCalendarDate;
  agendaContainer.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div>
          <h4 class="text-sm font-extrabold text-white">Scheduled Shift</h4>
          <p class="text-[11px] font-semibold text-slate-400">${date} August, 2026</p>
        </div>
        <span class="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">Target 8.0h</span>
      </div>

      <div class="space-y-3">
        <div class="p-3.5 rounded-2xl bg-[#1e263a]/90 backdrop-blur-md border-l-4 border-l-sky-400 border border-slate-700/60 space-y-1">
          <div class="flex items-center justify-between text-[11px] text-slate-300 font-bold">
            <span>09:00 - 18:00</span>
            <span class="text-emerald-400 font-extrabold">Active Shift</span>
          </div>
          <h5 class="text-xs font-bold text-white">Regular Work Shift</h5>
          <p class="text-[10px] text-slate-400 font-medium">On-Site Engineering Workspace</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-[#1e263a]/90 backdrop-blur-md border-l-4 border-l-amber-400 border border-slate-700/60 space-y-1">
          <div class="flex items-center justify-between text-[11px] text-slate-300 font-bold">
            <span>10:30 - 11:15</span>
            <span class="text-slate-400">45 min</span>
          </div>
          <h5 class="text-xs font-bold text-white">Engineering Stand-up</h5>
          <p class="text-[10px] text-slate-400 font-medium">Frontend & Architecture Sync</p>
        </div>
      </div>
    </div>
  `;
}

function selectCalendarDay(day) {
  selectedCalendarDate = day;
  renderCalendarGrid();
  showToast(`Selected date: Aug ${day}, 2026`, "info", "Calendar View");
}

async function renderTodayCard() {
  const res = await AttendanceAPI.getTodayAttendance();
  const today = res.data;

  const actionBox = document.getElementById("att-today-action-container");
  const statusBadge = document.getElementById("att-today-status-badge");

  if (statusBadge) {
    if (!today.isCheckedIn && !today.isCheckedOut) {
      statusBadge.className = "badge-absent";
      statusBadge.textContent = "Not Checked In";
    } else if (today.isCheckedIn && !today.isCheckedOut) {
      statusBadge.className = "badge-present animate-pulse";
      statusBadge.textContent = "Checked In (Active)";
    } else {
      statusBadge.className = "badge-approved";
      statusBadge.textContent = today.status || "Present";
    }
  }

  if (actionBox) {
    if (!today.isCheckedIn && !today.isCheckedOut) {
      actionBox.innerHTML = `
        <div class="flex items-center gap-3">
          <button onclick="handleAttendanceClockIn()" class="btn-clock-in py-3 px-6 text-sm flex-1 flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <span>Clock-in</span>
          </button>
          <button disabled class="btn-clock-out py-3 px-6 text-sm flex-1 opacity-50 cursor-not-allowed">
            Clock Out
          </button>
        </div>
      `;
    } else if (today.isCheckedIn && !today.isCheckedOut) {
      actionBox.innerHTML = `
        <div class="flex items-center gap-3">
          <button disabled class="btn-clock-in py-3 px-6 text-sm flex-1 opacity-50 cursor-not-allowed">
            Clocked In (${today.checkInTime})
          </button>
          <button onclick="handleAttendanceClockOut()" class="btn-clock-out py-3 px-6 text-sm flex-1 flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            <span>Clock Out</span>
          </button>
        </div>
      `;
    } else {
      actionBox.innerHTML = `
        <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-xs font-bold">
          Completed shift (${today.workingHours}). Checked out at ${today.checkOutTime}.
        </div>
      `;
    }
  }
}

async function handleAttendanceClockIn() {
  await AttendanceAPI.checkIn();
  showToast("Clocked in successfully!", "success", "Clock-in Confirmed");
  await renderTodayCard();
  await renderAttendanceHistory();
}

async function handleAttendanceClockOut() {
  await AttendanceAPI.checkOut();
  showToast("Clocked out successfully!", "success", "Clock-out Confirmed");
  await renderTodayCard();
  await renderAttendanceHistory();
}

async function renderAttendanceHistory() {
  const res = await AttendanceAPI.getAttendanceHistory(currentFilter);
  const records = res.data;
  const tbody = document.getElementById("att-history-tbody");

  if (!tbody) return;

  if (records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">No timesheet records.</td></tr>`;
    return;
  }

  tbody.innerHTML = records.map(r => {
    let badgeClass = "badge-present";
    if (r.status === "Half-day") badgeClass = "badge-halfday";
    if (r.status === "Absent") badgeClass = "badge-absent";
    if (r.status === "Leave") badgeClass = "badge-leave";

    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3.5 px-4 font-bold text-slate-900">${r.date}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-700">${r.checkIn}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-700">${r.checkOut}</td>
        <td class="py-3.5 px-4 font-extrabold text-emerald-600">${r.workingHours}</td>
        <td class="py-3.5 px-4"><span class="${badgeClass}">${r.status}</span></td>
      </tr>
    `;
  }).join('');
}

function setupFilterButtons() {
  const btns = document.querySelectorAll(".att-filter-btn");
  btns.forEach(btn => {
    btn.addEventListener("click", async () => {
      btns.forEach(b => {
        b.classList.remove("bg-slate-900", "text-white");
        b.classList.add("bg-slate-100", "text-slate-600");
      });
      btn.classList.remove("bg-slate-100", "text-slate-600");
      btn.classList.add("bg-slate-900", "text-white");

      currentFilter = btn.getAttribute("data-filter");
      await renderAttendanceHistory();
    });
  });
}

window.selectCalendarDay = selectCalendarDay;
window.handleAttendanceClockIn = handleAttendanceClockIn;
window.handleAttendanceClockOut = handleAttendanceClockOut;
