/**
 * DAYFLOW HRMS — HR Payroll Service
 */

const PayrollAPI = {
  async getPayrollOverview() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/admin/payroll");
    }
    const state = DayflowStore.loadState();
    const employees = state.employees;

    let totalPayroll = 0;
    const records = employees.map(emp => {
      const sal = emp.salary;
      totalPayroll += sal.gross;
      return {
        id: emp.id,
        name: emp.name,
        avatar: emp.profilePicture,
        department: emp.department,
        basic: sal.basic,
        hra: sal.hra,
        da: sal.da,
        deductions: sal.deductions,
        bonuses: sal.bonuses,
        gross: sal.gross,
        net: sal.net
      };
    });

    return DayflowAPI.mockResponse({
      totalPayroll,
      disbursement: 27293,
      disbursementPct: "40.89%",
      deductions: 50,
      bonuses: 61871,
      records
    });
  },

  async updateSalaryStructure(employeeId, salaryData) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request(`/admin/payroll/${employeeId}`, {
        method: "PUT",
        body: salaryData
      });
    }

    const state = DayflowStore.loadState();
    const emp = state.employees.find(e => e.id === employeeId);
    if (!emp) return DayflowAPI.mockResponse(null, true, "Employee not found");

    const basic = parseFloat(salaryData.basic) || 0;
    const hra = parseFloat(salaryData.hra) || 0;
    const da = parseFloat(salaryData.da) || 0;
    const deductions = parseFloat(salaryData.deductions) || 0;
    const bonuses = parseFloat(salaryData.bonuses) || 0;

    const gross = basic + hra + da + bonuses;
    const net = gross - deductions;

    emp.salary = { basic, hra, da, deductions, bonuses, gross, net };

    // Push HR activity log
    state.activities.unshift({
      id: Date.now(),
      title: `Salary Structure Updated for ${emp.name}`,
      desc: `New Gross: ₹ ${gross.toLocaleString()} • Net: ₹ ${net.toLocaleString()}`,
      time: "Just now",
      icon: "dollar-sign",
      type: "payroll"
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(emp.salary);
  }
};

window.PayrollAPI = PayrollAPI;
