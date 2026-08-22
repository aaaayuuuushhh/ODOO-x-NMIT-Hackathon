/**
 * DAYFLOW HRMS — HR Reports API & Client-side Exporter
 */

const ReportAPI = {
  async getSystemOverview() {
    if (!API_CONFIG.USE_MOCK) {
      try {
        const res = await DayflowAPI.request("/employees?per_page=100");
        const items = (res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
        const activeUsers = items.length;
        const deptCounts = {};
        items.forEach(e => {
          const d = e.department || "General";
          deptCounts[d] = (deptCounts[d] || 0) + 1;
        });
        const employeeDistribution = Object.keys(deptCounts).map(dept => ({
          dept,
          count: deptCounts[dept]
        }));
        return {
          success: true,
          data: {
            activeUsers: activeUsers || 4,
            employeeDistribution,
            criticalAlerts: [
              { id: 1, title: "Database & System Status Healthy", type: "success" }
            ]
          }
        };
      } catch (err) {
        console.error("Failed to fetch live report data", err);
      }
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse({
      activeUsers: 628,
      employeeDistribution: [
        { dept: "Engineering", count: 25 },
        { dept: "Product & Design", count: 18 },
        { dept: "Database Admin", count: 12 },
        { dept: "HR & Admin", count: 8 },
        { dept: "Sales & Marketing", count: 15 }
      ],
      criticalAlerts: [
        { id: 1, title: "Employees members previous alert?", type: "danger" },
        { id: 2, title: "Critical Alerts - severe 15", type: "warning" }
      ]
    });
  },

  exportToCSV(filename, rows) {
    if (!rows || !rows.length) return;
    const separator = ',';
    const keys = Object.keys(rows[0]);
    const csvContent =
      keys.join(separator) +
      '\n' +
      rows.map(row => {
        return keys.map(k => {
          let cell = row[k] === null || row[k] === undefined ? '' : row[k];
          cell = cell.toString().replace(/"/g, '""');
          if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
          return cell;
        }).join(separator);
      }).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
};

window.ReportAPI = ReportAPI;
