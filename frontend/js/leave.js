/**
 * DAYFLOW HRMS — Employee Leave & AI Smart Leave Application Controller
 */

let currentLeaveMode = "manual"; // "manual" | "smart"
let cachedLeaveBalances = { annual: 15, sick: 9, casual: 7, unpaid: 12 };
let leaveHistoryItems = [];

// Smart Leave Generator State
const smartLeaveState = {
  type: "Paid Leave",
  startDate: "",
  endDate: "",
  duration: 0,
  reasonId: "",
  reasonLabel: "",
  optionalDetails: "",
  generatedApp: null, // { subject: "", body: "" }
  editedBody: null,
  variantIndex: 0,
  isEditing: false
};

document.addEventListener("DOMContentLoaded", () => {
  initLeavePage();
});

async function initLeavePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "Leave & Time-Off Management";

  // Setup Date Constraints (min date = today)
  const todayStr = new Date().toISOString().split("T")[0];
  const sDate = document.getElementById("smart-start-date");
  const eDate = document.getElementById("smart-end-date");
  const mSDate = document.getElementById("leave-start-date");
  const mEDate = document.getElementById("leave-end-date");

  if (sDate) sDate.min = todayStr;
  if (eDate) eDate.min = todayStr;
  if (mSDate) mSDate.min = todayStr;
  if (mEDate) mEDate.min = todayStr;

  await renderLeaveBalances();
  await renderLeaveHistoryTable();
  setupManualLeaveForm();
  initSmartLeaveGenerator();
}

/**
 * Render Leave Balance Cards
 */
async function renderLeaveBalances() {
  try {
    const res = await LeaveAPI.getLeaveBalance();
    const bal = res.data || {};

    const paidAvail = bal.paidLeave ? bal.paidLeave.available : (bal.annual !== undefined ? bal.annual : 15);
    const paidUsed = bal.paidLeave ? bal.paidLeave.used : (18 - paidAvail);
    const paidTotal = bal.paidLeave ? bal.paidLeave.total : 18;

    const sickAvail = bal.sickLeave ? bal.sickLeave.available : (bal.sick !== undefined ? bal.sick : 9);
    const sickUsed = bal.sickLeave ? bal.sickLeave.used : (10 - sickAvail);
    const sickTotal = bal.sickLeave ? bal.sickLeave.total : 10;

    const unpaidAvail = bal.unpaidLeave ? bal.unpaidLeave.available : (bal.unpaid !== undefined ? bal.unpaid : 12);

    cachedLeaveBalances = {
      "Paid Leave": paidAvail,
      "Sick Leave": sickAvail,
      "Unpaid Leave": unpaidAvail,
      annual: paidAvail,
      sick: sickAvail,
      unpaid: unpaidAvail
    };

    const paidAvailEl = document.getElementById("leave-paid-avail");
    const paidTotalEl = document.getElementById("leave-paid-total");
    const sickAvailEl = document.getElementById("leave-sick-avail");
    const sickTotalEl = document.getElementById("leave-sick-total");
    const unpaidAvailEl = document.getElementById("leave-unpaid-avail");

    if (paidAvailEl) paidAvailEl.textContent = `${paidAvail} Days`;
    if (paidTotalEl) paidTotalEl.textContent = `Used: ${paidUsed} of ${paidTotal}`;

    if (sickAvailEl) sickAvailEl.textContent = `${sickAvail} Days`;
    if (sickTotalEl) sickTotalEl.textContent = `Used: ${sickUsed} of ${sickTotal}`;

    if (unpaidAvailEl) unpaidAvailEl.textContent = `${unpaidAvail} Days`;

    updateSmartTypeBalanceBadge();
  } catch (err) {
    console.error("Failed to load leave balances", err);
  }
}

/**
 * Switch between Manual and Smart Application modes
 */
function setLeaveMode(mode) {
  currentLeaveMode = mode;
  const manualTab = document.getElementById("tab-manual-mode");
  const smartTab = document.getElementById("tab-smart-mode");
  const manualForm = document.getElementById("leave-application-form");
  const smartContainer = document.getElementById("smart-leave-container");
  const cardTitle = document.getElementById("leave-card-title");
  const cardSubtitle = document.getElementById("leave-card-subtitle");

  if (mode === "smart") {
    if (manualTab) {
      manualTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-white/50";
    }
    if (smartTab) {
      smartTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-white text-slate-900 shadow-xs flex items-center gap-1.5";
    }
    if (manualForm) manualForm.classList.add("hidden");
    if (smartContainer) smartContainer.classList.remove("hidden");
    if (cardTitle) cardTitle.innerHTML = `<span class="flex items-center gap-2"><span>✨</span><span>Smart Leave Application</span></span>`;
    if (cardSubtitle) cardSubtitle.textContent = "AI-assisted guided application generator. Select a few options and get a formal request in seconds.";
    
    updateSmartTypeBalanceBadge();
    renderSmartReasonChips();
  } else {
    if (manualTab) {
      manualTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-white text-slate-900 shadow-xs";
    }
    if (smartTab) {
      smartTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-white/50 flex items-center gap-1.5";
    }
    if (manualForm) manualForm.classList.remove("hidden");
    if (smartContainer) smartContainer.classList.add("hidden");
    if (cardTitle) cardTitle.textContent = "Apply For Leave";
    if (cardSubtitle) cardSubtitle.textContent = "Submit a time-off request for HR approval. Duration calculated automatically.";
  }
}

/**
 * =========================================================================
 * MANUAL LEAVE FORM (EXISTING FLOW)
 * =========================================================================
 */
function setupManualLeaveForm() {
  const form = document.getElementById("leave-application-form");
  const startDateInput = document.getElementById("leave-start-date");
  const endDateInput = document.getElementById("leave-end-date");
  const daysInput = document.getElementById("leave-days-count");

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

/**
 * =========================================================================
 * ✨ SMART LEAVE APPLICATION GENERATOR FLOW
 * =========================================================================
 */
function initSmartLeaveGenerator() {
  renderSmartReasonChips();
  updateSmartTypeBalanceBadge();
}

/**
 * Step 1: Select Leave Type
 */
function selectSmartLeaveType(type) {
  smartLeaveState.type = type;
  smartLeaveState.reasonId = "";
  smartLeaveState.reasonLabel = "";

  const buttons = document.querySelectorAll("#smart-type-cards-grid .smart-type-btn");
  buttons.forEach(btn => {
    const btnType = btn.getAttribute("data-type");
    const checkEl = btn.querySelector(".smart-type-check");
    if (btnType === type) {
      btn.className = "smart-type-btn p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50/50 text-slate-900 text-left transition-all flex flex-col justify-between space-y-1 shadow-xs";
      if (checkEl) checkEl.classList.remove("hidden");
    } else {
      btn.className = "smart-type-btn p-3 rounded-xl border-2 border-slate-200 bg-white hover:border-slate-300 text-slate-900 text-left transition-all flex flex-col justify-between space-y-1";
      if (checkEl) checkEl.classList.add("hidden");
    }
  });

  updateSmartTypeBalanceBadge();
  renderSmartReasonChips();
  validateSmartDatesAndBalance();
}

function updateSmartTypeBalanceBadge() {
  const badge = document.getElementById("smart-type-balance-badge");
  if (!badge) return;
  const avail = cachedLeaveBalances[smartLeaveState.type] || 0;
  badge.textContent = `Available: ${avail} Days`;
}

/**
 * Step 2: Date Change & Duration Calculation
 */
function handleSmartDateChange() {
  const sInput = document.getElementById("smart-start-date");
  const eInput = document.getElementById("smart-end-date");
  const durationBadge = document.getElementById("smart-duration-badge");
  const errorBox = document.getElementById("smart-date-error");

  smartLeaveState.startDate = sInput ? sInput.value : "";
  smartLeaveState.endDate = eInput ? eInput.value : "";

  if (errorBox) {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
  }

  if (!smartLeaveState.startDate || !smartLeaveState.endDate) {
    smartLeaveState.duration = 0;
    if (durationBadge) durationBadge.textContent = "0 Days";
    return;
  }

  const s = new Date(smartLeaveState.startDate);
  const e = new Date(smartLeaveState.endDate);

  if (e < s) {
    if (errorBox) {
      errorBox.textContent = "End date cannot be before start date.";
      errorBox.classList.remove("hidden");
    }
    smartLeaveState.duration = 0;
    if (durationBadge) durationBadge.textContent = "Invalid Range";
    return;
  }

  const days = SmartLeaveGenerator.calculateDays(smartLeaveState.startDate, smartLeaveState.endDate);
  smartLeaveState.duration = days;

  if (durationBadge) {
    durationBadge.textContent = `${days} Day${days === 1 ? "" : "s"}`;
  }

  validateSmartDatesAndBalance();
}

function validateSmartDatesAndBalance() {
  const warningBox = document.getElementById("smart-balance-warning");
  const warningText = document.getElementById("smart-balance-warning-text");
  const avail = cachedLeaveBalances[smartLeaveState.type];

  if (avail !== undefined && smartLeaveState.duration > avail) {
    if (warningBox && warningText) {
      warningText.textContent = `Requested duration (${smartLeaveState.duration} days) exceeds your available ${smartLeaveState.type} balance (${avail} days).`;
      warningBox.classList.remove("hidden");
    }
  } else {
    if (warningBox) warningBox.classList.add("hidden");
  }
}

/**
 * Step 3: Render Dynamic Reason Chips
 */
function renderSmartReasonChips() {
  const container = document.getElementById("smart-reason-chips-container");
  if (!container) return;

  const reasons = (window.SmartLeaveGenerator && SmartLeaveGenerator.REASONS_BY_TYPE[smartLeaveState.type]) || [
    { id: "personal", label: "Personal reasons", phrase: "personal reasons" },
    { id: "other", label: "Other", phrase: "personal commitments" }
  ];

  container.innerHTML = reasons.map(r => {
    const isSelected = smartLeaveState.reasonId === r.id || smartLeaveState.reasonLabel === r.label;
    const activeClass = isSelected
      ? "bg-slate-900 text-white border-slate-900 shadow-xs font-extrabold"
      : "bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50 font-semibold";

    return `
      <button type="button" onclick="selectSmartReason('${r.id}', '${r.label}')" class="px-3.5 py-2 rounded-xl border text-xs transition-all duration-150 flex items-center gap-1.5 ${activeClass}">
        ${isSelected ? '<span class="text-emerald-400 text-xs">●</span>' : ''}
        <span>${r.label}</span>
      </button>
    `;
  }).join("");
}

function selectSmartReason(id, label) {
  smartLeaveState.reasonId = id;
  smartLeaveState.reasonLabel = label;

  const errorBox = document.getElementById("smart-reason-error");
  if (errorBox) {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
  }

  renderSmartReasonChips();
}

/**
 * Step 5: Handle AI Generate Click
 */
async function handleSmartGenerate() {
  const detailsInput = document.getElementById("smart-optional-details");
  smartLeaveState.optionalDetails = detailsInput ? detailsInput.value.trim() : "";

  const availableBalance = cachedLeaveBalances[smartLeaveState.type];
  const validation = SmartLeaveGenerator.validateInputs({
    leaveType: smartLeaveState.type,
    startDate: smartLeaveState.startDate,
    endDate: smartLeaveState.endDate,
    reasonLabel: smartLeaveState.reasonLabel,
    optionalDetails: smartLeaveState.optionalDetails
  }, availableBalance);

  // Clear previous errors
  const dateErr = document.getElementById("smart-date-error");
  const reasonErr = document.getElementById("smart-reason-error");
  if (dateErr) dateErr.classList.add("hidden");
  if (reasonErr) reasonErr.classList.add("hidden");

  if (!validation.isValid) {
    if (!smartLeaveState.startDate || !smartLeaveState.endDate || smartLeaveState.duration <= 0) {
      if (dateErr) {
        dateErr.textContent = (!smartLeaveState.startDate || !smartLeaveState.endDate) 
          ? "Please select both start and end dates." 
          : "Invalid date range selected.";
        dateErr.classList.remove("hidden");
      }
    }
    if (!smartLeaveState.reasonLabel) {
      if (reasonErr) {
        reasonErr.textContent = "Please select a reason category.";
        reasonErr.classList.remove("hidden");
      }
    }
    showToast(validation.errors[0] || "Please fill all required selections.", "error", "Validation Required");
    return;
  }

  // Show AI Shimmer Loading Animation
  const formView = document.getElementById("smart-form-view");
  const loadingState = document.getElementById("smart-loading-state");
  const reviewCard = document.getElementById("smart-review-card");

  if (formView) formView.classList.add("hidden");
  if (loadingState) loadingState.classList.remove("hidden");
  if (reviewCard) reviewCard.classList.add("hidden");

  // Call Generator Service
  try {
    const generated = await SmartLeaveGenerator.generateApplication({
      leaveType: smartLeaveState.type,
      startDate: smartLeaveState.startDate,
      endDate: smartLeaveState.endDate,
      reasonLabel: smartLeaveState.reasonLabel,
      reasonId: smartLeaveState.reasonId,
      optionalDetails: smartLeaveState.optionalDetails
    }, smartLeaveState.variantIndex);

    smartLeaveState.generatedApp = generated;
    smartLeaveState.editedBody = null; // reset edited override

    // Populate Review Screen
    populateSmartReviewScreen();

    // Show Review View
    if (loadingState) loadingState.classList.add("hidden");
    if (reviewCard) reviewCard.classList.remove("hidden");

    showToast("Application generated successfully! Please review below.", "success", "✨ Application Ready");
  } catch (err) {
    if (loadingState) loadingState.classList.add("hidden");
    if (formView) formView.classList.remove("hidden");
    showToast("Generation failed. Please try again.", "error");
  }
}

/**
 * Populate the review screen with current generated/edited application
 */
function populateSmartReviewScreen() {
  const subjectEl = document.getElementById("smart-review-subject");
  const bodyEl = document.getElementById("smart-review-body-view");
  const editContainer = document.getElementById("smart-edit-mode-container");
  const actionRow = document.getElementById("smart-review-actions");

  if (subjectEl && smartLeaveState.generatedApp) {
    subjectEl.textContent = smartLeaveState.generatedApp.subject;
  }

  const currentText = smartLeaveState.editedBody !== null 
    ? smartLeaveState.editedBody 
    : (smartLeaveState.generatedApp ? smartLeaveState.generatedApp.body : "");

  if (bodyEl) {
    bodyEl.textContent = currentText;
    bodyEl.classList.remove("hidden");
  }

  if (editContainer) editContainer.classList.add("hidden");
  if (actionRow) actionRow.classList.remove("hidden");
  smartLeaveState.isEditing = false;
}

/**
 * Edit Mode Handlers
 */
function startSmartEdit() {
  const bodyEl = document.getElementById("smart-review-body-view");
  const editContainer = document.getElementById("smart-edit-mode-container");
  const textarea = document.getElementById("smart-edit-textarea");
  const actionRow = document.getElementById("smart-review-actions");

  const currentText = smartLeaveState.editedBody !== null 
    ? smartLeaveState.editedBody 
    : (smartLeaveState.generatedApp ? smartLeaveState.generatedApp.body : "");

  if (textarea) textarea.value = currentText;

  if (bodyEl) bodyEl.classList.add("hidden");
  if (actionRow) actionRow.classList.add("hidden");
  if (editContainer) editContainer.classList.remove("hidden");
  smartLeaveState.isEditing = true;
}

function saveSmartEdit() {
  const textarea = document.getElementById("smart-edit-textarea");
  if (textarea) {
    smartLeaveState.editedBody = textarea.value.trim();
  }
  populateSmartReviewScreen();
  showToast("Custom changes saved to leave application.", "info", "Edited");
}

function cancelSmartEdit() {
  populateSmartReviewScreen();
}

/**
 * Regenerate with alternative phrasing using same parameters
 */
async function handleSmartRegenerate() {
  smartLeaveState.variantIndex += 1;
  const loadingState = document.getElementById("smart-loading-state");
  const reviewCard = document.getElementById("smart-review-card");

  if (reviewCard) reviewCard.classList.add("hidden");
  if (loadingState) loadingState.classList.remove("hidden");

  try {
    const generated = await SmartLeaveGenerator.generateApplication({
      leaveType: smartLeaveState.type,
      startDate: smartLeaveState.startDate,
      endDate: smartLeaveState.endDate,
      reasonLabel: smartLeaveState.reasonLabel,
      reasonId: smartLeaveState.reasonId,
      optionalDetails: smartLeaveState.optionalDetails
    }, smartLeaveState.variantIndex);

    smartLeaveState.generatedApp = generated;
    smartLeaveState.editedBody = null; // reset custom edits on fresh generation

    populateSmartReviewScreen();

    if (loadingState) loadingState.classList.add("hidden");
    if (reviewCard) reviewCard.classList.remove("hidden");

    showToast("Application regenerated with fresh phrasing.", "info", "✨ Regenerated");
  } catch (err) {
    if (loadingState) loadingState.classList.add("hidden");
    if (reviewCard) reviewCard.classList.remove("hidden");
  }
}

/**
 * Cancel Review & Return to Form
 */
function cancelSmartReview() {
  const formView = document.getElementById("smart-form-view");
  const reviewCard = document.getElementById("smart-review-card");
  if (reviewCard) reviewCard.classList.add("hidden");
  if (formView) formView.classList.remove("hidden");
}

/**
 * Confirmation Modal Handlers
 */
function openSmartSubmitConfirmModal() {
  const modal = document.getElementById("smart-confirm-modal");
  const detailsBox = document.getElementById("smart-confirm-details-box");

  if (detailsBox && smartLeaveState.generatedApp) {
    const sFormatted = SmartLeaveGenerator.formatDateNatural(smartLeaveState.startDate);
    const eFormatted = SmartLeaveGenerator.formatDateNatural(smartLeaveState.endDate);
    detailsBox.innerHTML = `
      <div class="flex justify-between py-1 border-b border-slate-200/60">
        <span class="text-slate-500 font-semibold">Leave Type:</span>
        <span class="font-extrabold text-slate-900">${smartLeaveState.type}</span>
      </div>
      <div class="flex justify-between py-1 border-b border-slate-200/60">
        <span class="text-slate-500 font-semibold">Date Range:</span>
        <span class="font-bold text-slate-800">${sFormatted} → ${eFormatted}</span>
      </div>
      <div class="flex justify-between py-1 border-b border-slate-200/60">
        <span class="text-slate-500 font-semibold">Duration:</span>
        <span class="font-extrabold text-emerald-600">${smartLeaveState.duration} Day${smartLeaveState.duration === 1 ? '' : 's'}</span>
      </div>
      <div class="flex justify-between py-1">
        <span class="text-slate-500 font-semibold">Reason Category:</span>
        <span class="font-bold text-slate-800">${smartLeaveState.reasonLabel}</span>
      </div>
    `;
  }

  if (modal) modal.classList.remove("hidden");
}

function closeSmartSubmitConfirmModal() {
  const modal = document.getElementById("smart-confirm-modal");
  if (modal) modal.classList.add("hidden");
}

/**
 * Execute Smart Leave Submission
 */
async function executeSmartLeaveSubmit() {
  closeSmartSubmitConfirmModal();

  const finalBody = smartLeaveState.editedBody !== null 
    ? smartLeaveState.editedBody 
    : (smartLeaveState.generatedApp ? smartLeaveState.generatedApp.body : "");

  const fullApplicationText = `${smartLeaveState.generatedApp.subject}\n\n${finalBody}`;

  try {
    await LeaveAPI.submitLeaveRequest({
      type: smartLeaveState.type,
      startDate: smartLeaveState.startDate,
      endDate: smartLeaveState.endDate,
      days: smartLeaveState.duration,
      reason: fullApplicationText
    });

    showToast("Leave application submitted successfully.", "success", "Leave Submitted");

    // Reset Smart State
    resetSmartLeaveState();

    // Refresh UI
    await renderLeaveBalances();
    await renderLeaveHistoryTable();

    // Return to setup form
    cancelSmartReview();
  } catch (err) {
    showToast(err.message || "Submission failed", "error");
  }
}

function resetSmartLeaveState() {
  smartLeaveState.startDate = "";
  smartLeaveState.endDate = "";
  smartLeaveState.duration = 0;
  smartLeaveState.reasonId = "";
  smartLeaveState.reasonLabel = "";
  smartLeaveState.optionalDetails = "";
  smartLeaveState.generatedApp = null;
  smartLeaveState.editedBody = null;

  const sInput = document.getElementById("smart-start-date");
  const eInput = document.getElementById("smart-end-date");
  const optInput = document.getElementById("smart-optional-details");
  const durationBadge = document.getElementById("smart-duration-badge");
  const warningBox = document.getElementById("smart-balance-warning");

  if (sInput) sInput.value = "";
  if (eInput) eInput.value = "";
  if (optInput) optInput.value = "";
  if (durationBadge) durationBadge.textContent = "0 Days";
  if (warningBox) warningBox.classList.add("hidden");

  renderSmartReasonChips();
}

/**
 * =========================================================================
 * LEAVE HISTORY TABLE & APPLICATION VIEWER MODAL
 * =========================================================================
 */
async function renderLeaveHistoryTable() {
  const res = await LeaveAPI.getLeaveHistory();
  leaveHistoryItems = res.data || [];
  const tbody = document.getElementById("leave-history-tbody");

  if (!tbody) return;

  if (leaveHistoryItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400 font-semibold">No leave requests submitted yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = leaveHistoryItems.map((req, index) => {
    let badgeClass = "badge-pending";
    if (req.status === "Approved") badgeClass = "badge-approved";
    if (req.status === "Rejected") badgeClass = "badge-rejected";

    const isFormalApp = req.reason && req.reason.includes("Leave Application");
    const displaySummary = req.reason ? req.reason.split("\n")[0].replace(/^Subject:\s*/, "") : "Leave Request";

    return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
        <td class="py-4 px-4 font-bold text-slate-900">${req.type}</td>
        <td class="py-4 px-4 font-semibold text-slate-700">${req.startDate}</td>
        <td class="py-4 px-4 font-semibold text-slate-700">${req.endDate}</td>
        <td class="py-4 px-4 font-extrabold text-indigo-600">${req.days} Day${req.days === 1 ? '' : 's'}</td>
        <td class="py-4 px-4 max-w-xs">
          <div class="flex items-center gap-2">
            <span class="truncate font-medium text-slate-700" title="${req.reason}">${displaySummary}</span>
            ${isFormalApp ? `
              <button type="button" onclick="openLetterViewerModal(${index})" class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-bold shrink-0 transition-all">
                View Letter
              </button>
            ` : ''}
          </div>
        </td>
        <td class="py-4 px-4">
          <span class="${badgeClass}">${req.status}</span>
        </td>
      </tr>
    `;
  }).join("");
}

function openLetterViewerModal(index) {
  const req = leaveHistoryItems[index];
  if (!req) return;

  const modal = document.getElementById("leave-letter-viewer-modal");
  const title = document.getElementById("letter-modal-title");
  const subtitle = document.getElementById("letter-modal-subtitle");
  const body = document.getElementById("letter-modal-body");

  if (title) title.textContent = `${req.type} — ${req.days} Day(s)`;
  if (subtitle) subtitle.textContent = `Applied: ${req.startDate} to ${req.endDate} • Status: ${req.status}`;
  if (body) body.textContent = req.reason || "No remarks provided.";

  if (modal) modal.classList.remove("hidden");
}

function closeLetterViewerModal() {
  const modal = document.getElementById("leave-letter-viewer-modal");
  if (modal) modal.classList.add("hidden");
}

// Window global bindings
window.setLeaveMode = setLeaveMode;
window.selectSmartLeaveType = selectSmartLeaveType;
window.handleSmartDateChange = handleSmartDateChange;
window.selectSmartReason = selectSmartReason;
window.handleSmartGenerate = handleSmartGenerate;
window.startSmartEdit = startSmartEdit;
window.saveSmartEdit = saveSmartEdit;
window.cancelSmartEdit = cancelSmartEdit;
window.handleSmartRegenerate = handleSmartRegenerate;
window.cancelSmartReview = cancelSmartReview;
window.openSmartSubmitConfirmModal = openSmartSubmitConfirmModal;
window.closeSmartSubmitConfirmModal = closeSmartSubmitConfirmModal;
window.executeSmartLeaveSubmit = executeSmartLeaveSubmit;
window.openLetterViewerModal = openLetterViewerModal;
window.closeLetterViewerModal = closeLetterViewerModal;
