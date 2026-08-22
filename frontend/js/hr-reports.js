/**
 * DAYFLOW / DEMURE HRMS — HR Reports & System Overview Controller
 * Aligned 1:1 with Screen 6 of HR Reference Image (System Overview & Role-selection)
 */

document.addEventListener("DOMContentLoaded", () => {
  initHRReports();
});

async function initHRReports() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "System Overview & Reports";

  renderDistributionChart();
  renderRoleSelectionPanel();

  DayflowState.subscribe(() => {
    renderRoleSelectionPanel();
  });
}

function renderDistributionChart() {
  const chartEl = document.getElementById("hr-rep-distribution-bars");
  if (!chartEl) return;

  const heights = [70, 95, 45, 30, 60];
  chartEl.innerHTML = heights.map((h, i) => `
    <div class="flex-1 flex flex-col items-center gap-1 group">
      <div class="w-full bg-[#181920] rounded-t-sm hover:bg-purple-600 transition-colors relative" style="height: ${h}px;"></div>
      <span class="text-[9px] font-bold text-slate-400">${i + 1}</span>
    </div>
  `).join('');
}

function renderRoleSelectionPanel() {
  const container = document.getElementById("hr-rep-role-selection-list");
  if (!container) return;

  const employees = DayflowState.getEmployees();
  const selectedId = DayflowState.getSelectedEmployeeId();

  container.innerHTML = employees.map(emp => {
    const isSelected = emp.id === selectedId;
    return `
      <div onclick="DayflowState.setSelectedEmployee('${emp.id}')" class="p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${isSelected ? 'bg-purple-50 border-purple-300 ring-2 ring-purple-500/20' : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100'}">
        <div class="flex items-center gap-3">
          <img src="${emp.profilePicture}" alt="${emp.name}" class="w-9 h-9 rounded-full object-cover ring-2 ring-purple-500/20">
          <div>
            <h5 class="text-xs font-extrabold text-slate-900">${emp.name}</h5>
            <span class="text-[10px] text-slate-400 block">${emp.email}</span>
          </div>
        </div>
        ${isSelected ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded bg-purple-600 text-white">Active</span>` : `<span class="text-[10px] font-bold text-slate-400">Select</span>`}
      </div>
    `;
  }).join('');
}

function handleExportAttendanceCSV() {
  const state = DayflowStore.loadState();
  const rows = state.organizationAttendance.map(a => ({
    EmployeeID: a.employeeId,
    Name: a.name,
    Status: a.status,
    WorkHours: a.workHours,
    PunchIn: a.punchIn
  }));
  ReportAPI.exportToCSV("DAYFLOW_Attendance_Report.csv", rows);
  showToast("Downloaded DAYFLOW_Attendance_Report.csv", "success", "Report Exported");
}

function handleExportPayrollCSV() {
  const state = DayflowStore.loadState();
  const rows = state.employees.map(e => ({
    EmployeeID: e.id,
    Name: e.name,
    Department: e.department,
    BasicSalary: e.salary.basic,
    HRA: e.salary.hra,
    GrossSalary: e.salary.gross,
    NetSalary: e.salary.net
  }));
  ReportAPI.exportToCSV("DAYFLOW_Payroll_Report.csv", rows);
  showToast("Downloaded DAYFLOW_Payroll_Report.csv", "success", "Report Exported");
}

window.handleExportAttendanceCSV = handleExportAttendanceCSV;
window.handleExportPayrollCSV = handleExportPayrollCSV;
