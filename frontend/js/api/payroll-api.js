/**
 * DAYFLOW HRMS — HR Payroll Service
 */

const PayrollAPI = {
  async getPayrollOverview() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/payroll/records?per_page=100");
      const items = (res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
      let totalPayroll = 0;
      let totalDisbursement = 0;
      let totalDeductions = 0;
      let totalAllowances = 0;

      const records = items.map(pr => {
        const emp = pr.employee || {};
        const basic = pr.basic_salary || 0;
        const allowances = pr.allowances || 0;
        const deductions = pr.deductions || 0;
        const gross = basic + allowances;
        const net = pr.net_salary || (gross - deductions);

        totalPayroll += gross;
        if (pr.status === 'PAID') totalDisbursement += net;
        totalDeductions += deductions;
        totalAllowances += allowances;

        return {
          id: emp.employee_id || pr.id,
          payrollId: pr.id,
          name: emp.first_name ? `${emp.first_name} ${emp.last_name}` : "Employee",
          avatar: emp.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
          department: emp.department || "General",
          basic,
          hra: Math.round(allowances * 0.4),
          da: Math.round(allowances * 0.6),
          deductions,
          bonuses: 0,
          gross,
          net,
          status: pr.status
        };
      });

      const disbursementPct = totalPayroll > 0 ? `${((totalDisbursement / totalPayroll) * 100).toFixed(2)}%` : "0%";

      return {
        success: true,
        data: {
          totalPayroll,
          disbursement: totalDisbursement,
          disbursementPct,
          deductions: totalDeductions,
          bonuses: totalAllowances,
          records
        }
      };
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
      const basic_salary = parseFloat(salaryData.basic) || 0;
      const allowances = (parseFloat(salaryData.hra) || 0) + (parseFloat(salaryData.da) || 0) + (parseFloat(salaryData.bonuses) || 0);
      const deductions = parseFloat(salaryData.deductions) || 0;

      const res = await DayflowAPI.request(`/payroll/salary-structure/${employeeId}`, {
        method: "PUT",
        body: { basic_salary, allowances, deductions }
      });
      return { success: true, data: res.data };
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
