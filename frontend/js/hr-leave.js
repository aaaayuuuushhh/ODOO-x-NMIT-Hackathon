/**
 * DAYFLOW HRMS — HR Leave Approval Controller
 * Aligned 1:1 with Screen 4 of HR Reference Image (Pending Leave Requests)
 */

let leaveFilterTab = "all";
let activeLeaveRequests = [];

document.addEventListener("DOMContentLoaded", () => {
  initHRLeavePage();
});

async function initHRLeavePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Pending Leave Requests";

  await renderLeaveRequestsTable();

  if (window.DayflowState && typeof DayflowState.subscribe === "function") {
    DayflowState.subscribe(() => {
      renderLeaveRequestsTable();
    });
  }
}

async function renderLeaveRequestsTable() {
  const res = await LeaveAPI.getAllLeaveRequests();
  activeLeaveRequests = res.data || [];
  let requests = [...activeLeaveRequests];
  const tbody = document.getElementById("hr-leave-tbody");

  if (!tbody) return;

  if (leaveFilterTab !== "all") {
    requests = requests.filter(r => r.status.toLowerCase() === leaveFilterTab.toLowerCase());
  }

  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-xs text-slate-400">No leave requests matching this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = requests.map((req, idx) => {
    let badgeClass = "badge-pending";
    if (req.status === "Approved") badgeClass = "badge-approved";
    if (req.status === "Rejected") badgeClass = "badge-rejected";

    const isPending = req.status === "Pending";
    const isFormalLetter = req.reason && (req.reason.includes("Leave Application") || req.reason.includes("\n"));
    const displayReason = req.reason ? req.reason.split("\n")[0].replace(/^Subject:\s*/, "") : (req.remark || "—");

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
        <td class="py-3.5 px-4 flex items-center gap-3">
          <input type="checkbox" class="w-4 h-4 rounded text-purple-600 focus:ring-purple-500/30">
          <img src="${req.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'}" alt="${req.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20">
          <div>
            <span class="font-extrabold text-slate-900 block">${req.name}</span>
            <span class="text-[10px] text-slate-400 block">${req.employeeId || 'EMP'}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 font-bold text-slate-700">${req.type}</td>
        <td class="py-3.5 px-4 font-semibold text-slate-600">${req.startDate} to ${req.endDate} (${req.days}d)</td>
        <td class="py-3.5 px-4 max-w-xs">
          <div class="flex items-center gap-2">
            <span class="truncate text-slate-700 font-medium" title="${req.reason}">${displayReason}</span>
            ${isFormalLetter ? `
              <button type="button" onclick="openHRLetterModal(${idx})" class="px-2 py-0.5 rounded bg-purple-50 text-purple-700 hover:bg-purple-100 text-[10px] font-bold shrink-0 transition-all">
                View Letter
              </button>
            ` : ''}
          </div>
        </td>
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

function openHRLetterModal(index) {
  const req = activeLeaveRequests[index];
  if (!req) return;

  const modal = document.getElementById("hr-letter-viewer-modal");
  const title = document.getElementById("hr-letter-modal-title");
  const subtitle = document.getElementById("hr-letter-modal-subtitle");
  const body = document.getElementById("hr-letter-modal-body");

  if (title) title.textContent = `${req.name} (${req.employeeId || 'EMP'}) — ${req.type}`;
  if (subtitle) subtitle.textContent = `Applied: ${req.startDate} to ${req.endDate} (${req.days} days) • Status: ${req.status}`;
  if (body) body.textContent = req.reason || "No application text provided.";

  if (modal) modal.classList.remove("hidden");
}

function closeHRLetterModal() {
  const modal = document.getElementById("hr-letter-viewer-modal");
  if (modal) modal.classList.add("hidden");
}

async function handleApproveLeave(id) {
  const commentInput = document.getElementById(`comment-input-${id}`);
  const hrComment = commentInput ? commentInput.value.trim() : "Approved by HR Admin";

  try {
    await LeaveAPI.reviewLeaveRequest(id, "APPROVE", hrComment);
    showToast("Approved leave request successfully!", "success", "Leave Approved");
    await renderLeaveRequestsTable();
  } catch (err) {
    showToast(err.message || "Action failed", "error");
  }
}

async function handleRejectLeave(id) {
  const commentInput = document.getElementById(`comment-input-${id}`);
  const hrComment = commentInput ? commentInput.value.trim() : "Rejected by HR Admin";

  try {
    await LeaveAPI.reviewLeaveRequest(id, "REJECT", hrComment);
    showToast("Rejected leave request.", "warning", "Leave Rejected");
    await renderLeaveRequestsTable();
  } catch (err) {
    showToast(err.message || "Action failed", "error");
  }
}

function filterLeaveTab(tab) {
  leaveFilterTab = tab;
  renderLeaveRequestsTable();
}

window.handleApproveLeave = handleApproveLeave;
window.handleRejectLeave = handleRejectLeave;
window.filterLeaveTab = filterLeaveTab;
window.openHRLetterModal = openHRLetterModal;
window.closeHRLetterModal = closeHRLetterModal;
