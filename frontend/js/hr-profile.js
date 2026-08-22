/**
 * DAYFLOW / DEMURE HRMS — HR Employee Profile Controller
 * Aligned 1:1 with Screen 2 of HR Reference Image (Alex Morgan - Full Profile)
 */

document.addEventListener("DOMContentLoaded", () => {
  initHRProfilePage();
});

function initHRProfilePage() {
  renderProfile();

  DayflowState.subscribe(() => {
    renderProfile();
  });
}

function renderProfile() {
  const emp = DayflowState.getSelectedEmployee();
  if (!emp) return;

  const headerTitle = document.getElementById("hr-prof-title");
  if (headerTitle) headerTitle.textContent = `${emp.name} - Full Profile`;

  const avatar = document.getElementById("hr-prof-avatar");
  const name = document.getElementById("hr-prof-name");
  const email = document.getElementById("hr-prof-email");
  const idInput = document.getElementById("hr-prof-id");

  if (avatar) avatar.src = emp.profilePicture;
  if (name) name.textContent = emp.name;
  if (email) email.textContent = emp.email;
  if (idInput) idInput.value = emp.id;

  const nameVal = document.getElementById("hr-prof-val-name");
  const emailVal = document.getElementById("hr-prof-val-email");
  const phoneVal = document.getElementById("hr-prof-val-phone");
  const addressVal = document.getElementById("prof-val-address");

  if (nameVal) nameVal.value = emp.name;
  if (emailVal) emailVal.value = emp.email;
  if (phoneVal) phoneVal.value = emp.phone;
  if (addressVal) addressVal.value = emp.address;

  renderOnboardingChecklist(emp.onboarding || []);
}

function renderOnboardingChecklist(items) {
  const container = document.getElementById("hr-prof-checklist-container");
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400 italic">No onboarding tasks.</p>`;
    return;
  }

  container.innerHTML = items.map((item, idx) => `
    <label class="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors text-xs font-semibold text-slate-800">
      <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleOnboardingItem(${idx})" class="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500/30">
      <span class="${item.done ? 'line-through text-slate-400' : 'text-slate-800'}">${item.label}</span>
    </label>
  `).join('');
}

function toggleOnboardingItem(idx) {
  const emp = DayflowState.getSelectedEmployee();
  if (emp && emp.onboarding && emp.onboarding[idx]) {
    emp.onboarding[idx].done = !emp.onboarding[idx].done;
    const state = DayflowStore.loadState();
    const target = state.employees.find(e => e.id === emp.id);
    if (target) target.onboarding = emp.onboarding;
    DayflowStore.saveState(state);
    renderOnboardingChecklist(emp.onboarding);
    showToast(`Updated onboarding item: ${emp.onboarding[idx].label}`, "info", "Onboarding Updated");
  }
}

function handleSuspendEmployee() {
  const emp = DayflowState.getSelectedEmployee();
  showToast(`Action executed: Suspended status for ${emp.name}`, "warning", "Employee Action");
}

function handleEditEmployeeProfile() {
  const emp = DayflowState.getSelectedEmployee();
  const phone = document.getElementById("hr-prof-val-phone").value;
  const address = document.getElementById("prof-val-address").value;

  emp.phone = phone;
  emp.address = address;

  const state = DayflowStore.loadState();
  const target = state.employees.find(e => e.id === emp.id);
  if (target) {
    target.phone = phone;
    target.address = address;
    DayflowStore.saveState(state);
  }

  showToast(`Saved profile changes for ${emp.name}`, "success", "Profile Updated");
}

window.toggleOnboardingItem = toggleOnboardingItem;
window.handleSuspendEmployee = handleSuspendEmployee;
window.handleEditEmployeeProfile = handleEditEmployeeProfile;
