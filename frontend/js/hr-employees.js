/**
 * DAYFLOW HRMS — HR Employee Directory Controller
 */

let employeeSearchQuery = "";
let selectedDeptFilter = "all";
let cachedEmployeesList = [];

document.addEventListener("DOMContentLoaded", () => {
  initHREmployees();
});

async function initHREmployees() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Employee Directory & Management";

  await renderEmployeeTable();
  setupSearchAndFilters();

  DayflowState.subscribe(() => {
    renderEmployeeTable();
  });
}

async function renderEmployeeTable() {
  const tbody = document.getElementById("hr-emp-tbody");
  if (!tbody) return;

  try {
    const res = await EmployeeAPI.getAllEmployees();
    cachedEmployeesList = res.data || DayflowState.getEmployees();
  } catch (err) {
    cachedEmployeesList = DayflowState.getEmployees();
  }

  let employees = [...cachedEmployeesList];
  const selectedId = DayflowState.getSelectedEmployeeId();

  // Search Filter
  if (employeeSearchQuery.trim().length > 0) {
    const q = employeeSearchQuery.toLowerCase();
    employees = employees.filter(e => 
      e.name.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q)
    );
  }

  // Department Filter
  if (selectedDeptFilter !== "all") {
    employees = employees.filter(e => e.department === selectedDeptFilter);
  }

  if (employees.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-xs text-slate-400">No matching employees found in directory.</td></tr>`;
    return;
  }

  tbody.innerHTML = employees.map(emp => {
    const isSelected = emp.id === selectedId;
    let badgeClass = "badge-present";
    if (emp.status === "Absent" || emp.status === "Inactive") badgeClass = "badge-absent";
    if (emp.status === "Sick Leave") badgeClass = "badge-leave";

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors ${isSelected ? 'bg-purple-50/60' : ''}">
        <td class="py-3.5 px-4 flex items-center gap-3">
          <img src="${emp.profilePicture}" alt="${emp.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20">
          <div>
            <span class="font-extrabold text-slate-900 block">${emp.name}</span>
            <span class="text-[10px] text-slate-400 block">${emp.email}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 font-bold text-slate-700">${emp.id}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-600">${emp.department}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-600">${emp.designation}</td>
        <td class="py-3.5 px-4"><span class="${badgeClass}">${emp.status}</span></td>
        <td class="py-3.5 px-4 font-semibold text-slate-500">${emp.leaveStatus || 'No Active Leave'}</td>
        <td class="py-3.5 px-4 text-slate-500">${emp.joiningDate || '—'}</td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-2">
            <button onclick="DayflowState.setSelectedEmployee('${emp.id}')" class="px-2.5 py-1 rounded-lg ${isSelected ? 'bg-purple-600 text-white font-extrabold' : 'bg-slate-100 text-slate-700 font-bold hover:bg-purple-100 hover:text-purple-700'} transition-all text-[11px]">
              ${isSelected ? 'Active Target' : 'Select Target'}
            </button>
            <a href="hr-employee-profile.html" onclick="DayflowState.setSelectedEmployee('${emp.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all text-[11px]">
              View Profile
            </a>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function setupSearchAndFilters() {
  const searchInput = document.getElementById("hr-emp-search-input");
  const deptSelect = document.getElementById("hr-emp-dept-filter");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      employeeSearchQuery = e.target.value;
      renderEmployeeTable();
    });
  }

  if (deptSelect) {
    deptSelect.addEventListener("change", (e) => {
      selectedDeptFilter = e.target.value;
      renderEmployeeTable();
    });
  }
}
