/**
 * DAYFLOW HRMS — HR Reports API & Client-side Exporter
 */

const ReportAPI = {
  async getSystemOverview() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/admin/reports/overview");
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
