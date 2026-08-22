/**
 * DAYFLOW HRMS — Employee Attendance Module Controller (Dayflow Design Aligned)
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
  const daysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  let html = daysHeader.map(d => `<div class="text-center text-[10px] font-bold text-slate-400 py-1 uppercase">${d}</div>`).join('');

  // Offset days
  for (let i = 0; i < 5; i++) {
    html += `<div class="calendar-day-cell text-slate-300 pointer-events-none">${26 + i}</div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === todayDate;
    const isSelected = d === selectedCalendarDate;
    let cellClass = "calendar-day-cell";

    if (isSelected) {
      cellClass += " active-day";
    } else if (isToday) {
      cellClass += " today-cell";
    }

    html += `<div onclick="selectCalendarDay(${d})" class="${cellClass}">${d}</div>`;
  }

  gridContainer.innerHTML = html;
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
