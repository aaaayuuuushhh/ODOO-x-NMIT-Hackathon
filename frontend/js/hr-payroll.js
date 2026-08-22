/**
 * DAYFLOW / DEMURE HRMS — Company Payroll Dashboard Controller
 * Aligned 1:1 with Screen 5 of HR Reference Image (Company Payroll Dashboard)
 */

let editingEmployeeId = null;

document.addEventListener("DOMContentLoaded", () => {
  initHRPayroll();
});

async function initHRPayroll() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Company Payroll Dashboard";

  await renderPayrollOverview();

  DayflowState.subscribe(() => {
    renderPayrollOverview();
  });
}

async function renderPayrollOverview() {
  const res = await PayrollAPI.getPayrollOverview();
  const data = res.data;

  const totalPayrollEl = document.getElementById("hr-pay-total");
  const disbEl = document.getElementById("hr-pay-disbursement");
  const disbPctEl = document.getElementById("hr-pay-disb-pct");
  const dedEl = document.getElementById("hr-pay-deductions");
  const bonusEl = document.getElementById("hr-pay-bonuses");

  if (totalPayrollEl) totalPayrollEl.textContent = `Rs ${data.totalPayroll.toLocaleString()}`;
  if (disbEl) disbEl.textContent = data.disbursement.toLocaleString();
  if (disbPctEl) disbPctEl.textContent = data.disbursementPct;
  if (dedEl) dedEl.textContent = data.deductions;
  if (bonusEl) bonusEl.textContent = data.bonuses.toLocaleString();

  renderPayrollTable(data.records);
}

function renderPayrollTable(records) {
  const tbody = document.getElementById("hr-pay-tbody");
  if (!tbody) return;

  if (!records || records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-xs text-slate-400">No payroll records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = records.map(r => `
    <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
      <td class="py-3.5 px-4 flex items-center gap-3">
        <img src="${r.avatar}" alt="${r.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20">
        <div>
          <span class="font-extrabold text-slate-900 block">${r.name}</span>
          <span class="text-[10px] text-slate-400 block">${r.id}</span>
        </div>
      </td>
      <td class="py-3.5 px-4 font-semibold text-slate-600">${r.department}</td>
      <td class="py-3.5 px-4">
        <span class="font-bold text-slate-900">₹ ${r.basic.toLocaleString()}</span>
        <span class="text-[10px] text-slate-400 block">HRA: ₹ ${r.hra.toLocaleString()} | DA: ₹ ${r.da.toLocaleString()}</span>
      </td>
      <td class="py-3.5 px-4 font-bold text-rose-600">- ₹ ${r.deductions.toLocaleString()}</td>
      <td class="py-3.5 px-4 font-bold text-emerald-600">+ ₹ ${r.bonuses.toLocaleString()}</td>
      <td class="py-3.5 px-4 font-extrabold text-slate-900">₹ ${r.net.toLocaleString()}</td>
      <td class="py-3.5 px-4">
        <div class="flex items-center gap-2">
          <button onclick="openEditSalaryModal('${r.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all text-[11px]">Edit Structure</button>
          <button onclick="showToast('Viewing payslip for ${r.name}...', 'info')" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-all text-[11px]">View Payslip</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openEditSalaryModal(employeeId) {
  editingEmployeeId = employeeId;
  const state = DayflowStore.loadState();
  const emp = state.employees.find(e => e.id === employeeId);
  if (!emp) return;

  const modal = document.getElementById("salary-edit-modal");
  const modalName = document.getElementById("modal-salary-emp-name");

  const basicInput = document.getElementById("modal-salary-basic");
  const hraInput = document.getElementById("modal-salary-hra");
  const daInput = document.getElementById("modal-salary-da");
  const dedInput = document.getElementById("modal-salary-deductions");
  const bonusInput = document.getElementById("modal-salary-bonuses");

  if (modalName) modalName.textContent = `Edit Salary Structure — ${emp.name} (${emp.id})`;
  if (basicInput) basicInput.value = emp.salary.basic;
  if (hraInput) hraInput.value = emp.salary.hra;
  if (daInput) daInput.value = emp.salary.da;
  if (dedInput) dedInput.value = emp.salary.deductions;
  if (bonusInput) bonusInput.value = emp.salary.bonuses;

  if (modal) modal.classList.remove("hidden");
}

function closeEditSalaryModal() {
  const modal = document.getElementById("salary-edit-modal");
  if (modal) modal.classList.add("hidden");
}

async function saveSalaryStructureEdit() {
  if (!editingEmployeeId) return;

  const basic = document.getElementById("modal-salary-basic").value;
  const hra = document.getElementById("modal-salary-hra").value;
  const da = document.getElementById("modal-salary-da").value;
  const deductions = document.getElementById("modal-salary-deductions").value;
  const bonuses = document.getElementById("modal-salary-bonuses").value;

  try {
    await PayrollAPI.updateSalaryStructure(editingEmployeeId, { basic, hra, da, deductions, bonuses });
    showToast("Salary structure updated & persisted successfully!", "success", "Payroll Updated");
    closeEditSalaryModal();
    await renderPayrollOverview();
  } catch (err) {
    showToast("Failed to update salary", "error");
  }
}

window.openEditSalaryModal = openEditSalaryModal;
window.closeEditSalaryModal = closeEditSalaryModal;
window.saveSalaryStructureEdit = saveSalaryStructureEdit;
