/**
 * DAYFLOW / DEMURE HRMS — HR Leave Approval Controller
 * Aligned 1:1 with Screen 4 of HR Reference Image (Pending Leave Requests)
 */

let leaveFilterTab = "all";

document.addEventListener("DOMContentLoaded", () => {
  initHRLeavePage();
});

function initHRLeavePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Pending Leave Requests";

  renderLeaveRequestsTable();

  DayflowState.subscribe(() => {
    renderLeaveRequestsTable();
  });
}

function renderLeaveRequestsTable() {
  const state = DayflowStore.loadState();
  let requests = state.leaveRequests || [];
  const tbody = document.getElementById("hr-leave-tbody");

  if (!tbody) return;

  if (leaveFilterTab !== "all") {
    requests = requests.filter(r => r.status.toLowerCase() === leaveFilterTab.toLowerCase());
  }

  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-xs text-slate-400">No leave requests matching this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = requests.map(req => {
    let badgeClass = "badge-pending";
    if (req.status === "Approved") badgeClass = "badge-approved";
    if (req.status === "Rejected") badgeClass = "badge-rejected";

    const isPending = req.status === "Pending";

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
        <td class="py-3.5 px-4 flex items-center gap-3">
          <input type="checkbox" class="w-4 h-4 rounded text-purple-600 focus:ring-purple-500/30">
          <img src="${req.avatar}" alt="${req.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20">
          <div>
            <span class="font-extrabold text-slate-900 block">${req.name}</span>
            <span class="text-[10px] text-slate-400 block">${req.employeeId || 'EMP'}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 font-bold text-slate-700">${req.type}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-600">${req.startDate} to ${req.endDate} (${req.days}d)</td>
        <td class="py-3.5 px-4 max-w-xs text-slate-600 truncate">${req.reason || req.remark || '—'}</td>
        <td class="py-3.5 px-4"><span class="${badgeClass}">${req.status}</span></td>
        <td class="py-3.5 px-4">
          <input type="text" id="comment-input-${req.id}" placeholder="Comments..." value="${req.hrComment || ''}" class="w-28 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-800">
        </td>
        <td class="py-3.5 px-4">
          ${isPending ? `
            <div class="flex items-center gap-2">
              <button onclick="handleApproveLeave('${req.id}')" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm transition-all">Approve</button>
              <button onclick="handleRejectLeave('${req.id}')" class="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] shadow-sm transition-all">Reject</button>
            </div>
          ` : `
            <span class="text-[11px] font-bold text-slate-400">Decision Final</span>
          `}
        </td>
      </tr>
    `;
  }).join('');
}

function handleApproveLeave(id) {
  const commentInput = document.getElementById(`comment-input-${id}`);
  const hrComment = commentInput ? commentInput.value.trim() : "";

  const state = DayflowStore.loadState();
  const req = state.leaveRequests.find(r => r.id === id);
  if (req) {
    req.status = "Approved";
    req.hrComment = hrComment || "Approved by HR Admin";

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: `${req.name}'s Leave Request Approved`,
      desc: `Approved ${req.days} day(s) ${req.type} (${req.startDate} to ${req.endDate})`,
      time: "Just now",
      icon: "check-circle",
      type: "approved"
    });

    // Add notification
    state.notifications.unshift({
      id: Date.now(),
      title: "Leave Request Approved",
      message: `HR Admin approved ${req.name}'s leave request.`,
      time: "Just now",
      read: false
    });

    DayflowStore.saveState(state);
    showToast(`Approved leave request for ${req.name}!`, "success", "Leave Approved");
    renderLeaveRequestsTable();
  }
}

function handleRejectLeave(id) {
  const commentInput = document.getElementById(`comment-input-${id}`);
  const hrComment = commentInput ? commentInput.value.trim() : "";

  const state = DayflowStore.loadState();
  const req = state.leaveRequests.find(r => r.id === id);
  if (req) {
    req.status = "Rejected";
    req.hrComment = hrComment || "Rejected by HR Admin";

    state.activities.unshift({
      id: Date.now(),
      title: `${req.name}'s Leave Request Rejected`,
      desc: `Rejected ${req.type} request. Comment: ${req.hrComment}`,
      time: "Just now",
      icon: "x-circle",
      type: "rejected"
    });

    DayflowStore.saveState(state);
    showToast(`Rejected leave request for ${req.name}.`, "warning", "Leave Rejected");
    renderLeaveRequestsTable();
  }
}

function filterLeaveTab(tab) {
  leaveFilterTab = tab;
  renderLeaveRequestsTable();
}

window.handleApproveLeave = handleApproveLeave;
window.handleRejectLeave = handleRejectLeave;
window.filterLeaveTab = filterLeaveTab;
