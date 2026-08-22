/**
 * DAYFLOW / DEMURE HRMS — Centralized State Manager & Employee Switcher Event Bus
 */

const stateListeners = [];

const DayflowState = {
  load() {
    return DayflowStore.loadState();
  },

  save(state) {
    DayflowStore.saveState(state);
    this.notify(state);
  },

  getEmployees() {
    const state = this.load();
    return state.employees || [];
  },

  getSelectedEmployeeId() {
    const state = this.load();
    return state.selectedEmployeeId || "EMP002";
  },

  getSelectedEmployee() {
    const state = this.load();
    const id = state.selectedEmployeeId || "EMP002";
    return state.employees.find(e => e.id === id) || state.employees[0];
  },

  setSelectedEmployee(employeeId) {
    const state = this.load();
    const exists = state.employees.some(e => e.id === employeeId);
    if (!exists) return;

    state.selectedEmployeeId = employeeId;
    // Update current employee payload as well for synchronous views
    const selected = state.employees.find(e => e.id === employeeId);
    if (selected) {
      state.currentEmployee = {
        ...selected,
        salaryStructure: {
          basicSalary: selected.salary.basic,
          hra: selected.salary.hra,
          specialAllowance: selected.salary.da,
          conveyanceAllowance: 3000,
          pfDeduction: selected.salary.deductions,
          taxDeduction: 4200,
          grossSalary: selected.salary.gross,
          netSalary: selected.salary.net
        }
      };
    }

    this.save(state);
    showToast(`Switched active HR target to: ${selected.name} (${selected.id})`, "info", "Employee Switcher");
  },

  subscribe(callback) {
    if (typeof callback === "function") {
      stateListeners.push(callback);
    }
  },

  notify(state) {
    stateListeners.forEach(fn => {
      try { fn(state); } catch (e) { console.error("Error in state subscriber", e); }
    });
  }
};

window.DayflowState = DayflowState;
