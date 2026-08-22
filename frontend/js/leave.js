/**
 * DAYFLOW HRMS — Employee Leave Application Controller
 */

document.addEventListener("DOMContentLoaded", () => {
  initLeavePage();
});

async function initLeavePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Leave & Time-Off Management";

  await renderLeaveBalances();
  await renderLeaveHistoryTable();
  setupLeaveFormCalculations();
}

async function renderLeaveBalances() {
  const res = await LeaveAPI.getLeaveBalance();
  const bal = res.data;

  const paidAvailEl = document.getElementById("leave-paid-avail");
  const paidTotalEl = document.getElementById("leave-paid-total");
  const sickAvailEl = document.getElementById("leave-sick-avail");
  const sickTotalEl = document.getElementById("leave-sick-total");
  const unpaidAvailEl = document.getElementById("leave-unpaid-avail");

  if (paidAvailEl) paidAvailEl.textContent = `${bal.paidLeave.available} Days`;
  if (paidTotalEl) paidTotalEl.textContent = `Used: ${bal.paidLeave.used} of ${bal.paidLeave.total}`;

  if (sickAvailEl) sickAvailEl.textContent = `${bal.sickLeave.available} Days`;
  if (sickTotalEl) sickTotalEl.textContent = `Used: ${bal.sickLeave.used} of ${bal.sickLeave.total}`;

  if (unpaidAvailEl) unpaidAvailEl.textContent = `${bal.unpaidLeave.available} Days`;
}

function setupLeaveFormCalculations() {
  const form = document.getElementById("leave-application-form");
  const startDateInput = document.getElementById("leave-start-date");
  const endDateInput = document.getElementById("leave-end-date");
  const daysInput = document.getElementById("leave-days-count");

  // Set min date to today
  const todayStr = new Date().toISOString().split('T')[0];
  if (startDateInput) startDateInput.min = todayStr;
  if (endDateInput) endDateInput.min = todayStr;

  function calculateDays() {
    const startVal = startDateInput.value;
    const endVal = endDateInput.value;

    if (!startVal || !endVal) {
      if (daysInput) daysInput.value = "0";
      return;
    }

    const start = new Date(startVal);
    const end = new Date(endVal);

    if (end < start) {
      showToast("End date cannot be prior to start date.", "warning", "Invalid Date Range");
      endDateInput.value = startVal;
      if (daysInput) daysInput.value = "1";
      return;
    }

    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (daysInput) daysInput.value = diffDays.toString();
  }

  if (startDateInput) startDateInput.addEventListener("change", calculateDays);
  if (endDateInput) endDateInput.addEventListener("change", calculateDays);

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const type = document.getElementById("leave-type-select").value;
      const startDate = startDateInput.value;
      const endDate = endDateInput.value;
      const days = parseInt(daysInput.value, 10);
      const reason = document.getElementById("leave-reason-text").value;

      try {
        await LeaveAPI.submitLeaveRequest({ type, startDate, endDate, days, reason });
        showToast("Leave application submitted successfully! Status: Pending HR Approval.", "success", "Request Submitted");
        
        // Reset form
        form.reset();
        if (daysInput) daysInput.value = "0";

        await renderLeaveBalances();
        await renderLeaveHistoryTable();
      } catch (err) {
        showToast(err.message || "Submission failed", "error");
      }
    });
  }
}

async function renderLeaveHistoryTable() {
  const res = await LeaveAPI.getLeaveHistory();
  const requests = res.data;
  const tbody = document.getElementById("leave-history-tbody");

  if (!tbody) return;

  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">No leave requests submitted yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = requests.map(req => {
    let badgeClass = "badge-pending";
    if (req.status === "Approved") badgeClass = "badge-approved";
    if (req.status === "Rejected") badgeClass = "badge-rejected";

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
        <td class="py-4 px-4 font-bold text-slate-900">${req.type}</td>
        <td class="py-4 px-4 font-semibold text-slate-700">${req.startDate}</td>
        <td class="py-4 px-4 font-semibold text-slate-700">${req.endDate}</td>
        <td class="py-4 px-4 font-extrabold text-indigo-600">${req.days} Day${req.days === 1 ? '' : 's'}</td>
        <td class="py-4 px-4 max-w-xs text-slate-600 truncate" title="${req.reason}">${req.reason}</td>
        <td class="py-4 px-4">
          <span class="${badgeClass}">${req.status}</span>
        </td>
      </tr>
    `;
  }).join('');
}
