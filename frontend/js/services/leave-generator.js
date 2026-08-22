/**
 * DAYFLOW HRMS — AI Smart Leave Application Generator Service
 * Modular service for intelligent leave generation with natural language variations.
 */

(function () {
  const REASONS_BY_TYPE = {
    "Paid Leave": [
      { id: "personal_work", label: "Personal work", phrase: "personal work and essential commitments" },
      { id: "family_function", label: "Family function", phrase: "an upcoming family function" },
      { id: "travel", label: "Travel", phrase: "planned travel and personal commitments" },
      { id: "personal_appointment", label: "Personal appointment", phrase: "a scheduled personal appointment" },
      { id: "other", label: "Other", phrase: "personal matters requiring my presence" }
    ],
    "Sick Leave": [
      { id: "fever_illness", label: "Fever / illness", phrase: "a fever and medical rest" },
      { id: "medical_appointment", label: "Medical appointment", phrase: "a scheduled medical consultation and health checkup" },
      { id: "recovery", label: "Recovery", phrase: "medical rest and recovery as advised by my physician" },
      { id: "family_medical", label: "Family medical emergency", phrase: "a family medical emergency requiring my immediate attention" },
      { id: "other", label: "Other", phrase: "health-related circumstances" }
    ],
    "Unpaid Leave": [
      { id: "personal_reasons", label: "Personal reasons", phrase: "unavoidable personal reasons" },
      { id: "family_reasons", label: "Family reasons", phrase: "family-related responsibilities" },
      { id: "financial_personal", label: "Financial/personal circumstances", phrase: "urgent personal circumstances" },
      { id: "extended_absence", label: "Extended absence", phrase: "an extended personal requirement" },
      { id: "other", label: "Other", phrase: "personal obligations" }
    ]
  };

  /**
   * Format a date string (YYYY-MM-DD) into natural format: e.g. "25 August 2026"
   */
  function formatDateNatural(dateStr) {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const monthName = months[monthIndex] || "";
    return `${day} ${monthName} ${year}`;
  }

  /**
   * Calculates duration in days between two dates inclusive.
   */
  function calculateDays(startDateStr, endDateStr) {
    if (!startDateStr || !endDateStr) return 0;
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    if (end < start) return -1;
    const diffTime = end.getTime() - start.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  /**
   * Get current logged-in employee details.
   */
  function getLoggedInEmployee() {
    let name = "Aayush Sharma";
    let employeeId = "EMP001";
    let department = "Engineering & Technology";

    if (window.DayflowStore && typeof DayflowStore.loadState === "function") {
      try {
        const state = DayflowStore.loadState();
        if (state.currentEmployee) {
          name = state.currentEmployee.name || name;
          employeeId = state.currentEmployee.id || employeeId;
          department = state.currentEmployee.department || department;
        } else if (state.employees && state.employees.length > 0) {
          name = state.employees[0].name || name;
          employeeId = state.employees[0].id || employeeId;
          department = state.employees[0].department || department;
        }
      } catch (e) {
        console.warn("Could not read currentEmployee from DayflowStore", e);
      }
    }

    const rawSession = localStorage.getItem("DAYFLOW_SESSION");
    if (rawSession) {
      try {
        const session = JSON.parse(rawSession);
        if (session && session.user) {
          const user = session.user;
          const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim();
          if (fullName) name = fullName;
          if (user.employee_id) employeeId = user.employee_id;
          if (user.department) department = user.department;
        }
      } catch (e) {}
    }

    return { name, employeeId, department };
  }

  /**
   * Validate all form inputs
   */
  function validateInputs(data, availableBalance = null) {
    const errors = [];

    if (!data.leaveType || !REASONS_BY_TYPE[data.leaveType]) {
      errors.push("Please select a valid leave type (Paid, Sick, or Unpaid).");
    }

    if (!data.startDate) {
      errors.push("Please select a start date.");
    }

    if (!data.endDate) {
      errors.push("Please select an end date.");
    }

    if (data.startDate && data.endDate) {
      const days = calculateDays(data.startDate, data.endDate);
      if (days === -1) {
        errors.push("End date cannot be prior to start date.");
      } else if (days === 0) {
        errors.push("Invalid date range selected.");
      }
    }

    if (!data.reasonLabel) {
      errors.push("Please select a reason category for your leave.");
    }

    // Balance check warning if applicable
    let balanceWarning = null;
    if (availableBalance !== null && typeof availableBalance === "number") {
      const days = calculateDays(data.startDate, data.endDate);
      if (days > availableBalance) {
        balanceWarning = `Requested duration (${days} days) exceeds your available ${data.leaveType} balance (${availableBalance} days).`;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      balanceWarning
    };
  }

  /**
   * Deterministic Natural Language Application Generator
   * Supports multiple natural professional phrasing variants.
   */
  function generateApplicationText(data, variantIndex = 0) {
    const emp = getLoggedInEmployee();
    const startFormatted = formatDateNatural(data.startDate);
    const endFormatted = formatDateNatural(data.endDate);
    const days = calculateDays(data.startDate, data.endDate);
    const dayLabel = days === 1 ? "1 day" : `${days} days`;

    // Find reason phrase
    const reasons = REASONS_BY_TYPE[data.leaveType] || [];
    const matched = reasons.find(r => r.label === data.reasonLabel || r.id === data.reasonId);
    let reasonPhrase = matched ? matched.phrase : (data.reasonLabel || "personal commitments");

    // Process optional details
    let detailsText = "";
    if (data.optionalDetails && data.optionalDetails.trim().length > 0) {
      const cleanDetails = data.optionalDetails.trim().replace(/^[,.\s]+|[,.\s]+$/g, "");
      detailsText = ` Specifically, ${cleanDetails}.`;
    }

    const isSingleDay = data.startDate === data.endDate;
    const dateRangeText = isSingleDay 
      ? `on ${startFormatted} (${dayLabel})`
      : `from ${startFormatted} to ${endFormatted} (${dayLabel})`;

    const variants = [
      // Variant 0: Standard Professional & Natural
      {
        subject: `Leave Application — ${data.leaveType}`,
        body: `Dear HR,

I would like to request ${data.leaveType.toLowerCase()} ${dateRangeText} due to ${reasonPhrase}.${detailsText}

I will be unavailable during this period and will ensure that any necessary work is completed or communicated to the team beforehand.

I kindly request you to approve my leave for the mentioned period.

Thank you for your consideration.

Regards,
${emp.name}
${emp.employeeId}`
      },

      // Variant 1: Courteous & Structured
      {
        subject: `Leave Application — ${data.leaveType} (${startFormatted}${!isSingleDay ? ' – ' + endFormatted : ''})`,
        body: `Dear HR Team,

I am writing to formally apply for ${data.leaveType.toLowerCase()} ${dateRangeText} on account of ${reasonPhrase}.${detailsText}

I have planned my work deliverables accordingly so that ongoing operations remain unaffected during my absence. In case of any critical requirement, I can be reached via email.

I hope you will find everything in order and kindly grant approval for my leave request.

Thank you for your support and understanding.

Best regards,
${emp.name}
${emp.employeeId}`
      },

      // Variant 2: Formal & Direct
      {
        subject: `Formal Request for ${data.leaveType} — ${emp.name}`,
        body: `Dear HR Department,

Please accept this application for ${data.leaveType.toLowerCase()} ${dateRangeText} owing to ${reasonPhrase}.${detailsText}

Prior to proceeding on leave, I will hand over pending tasks and coordinate with my colleagues to ensure smooth continuation of workflow.

I kindly request you to consider and approve my leave application for the stated dates.

Thank you for your time and assistance.

Sincerely,
${emp.name}
${emp.employeeId}`
      }
    ];

    const idx = Math.abs(variantIndex) % variants.length;
    return variants[idx];
  }

  /**
   * Async generation entrypoint with simulated realistic AI generation latency (~450ms)
   */
  async function generateApplication(data, variantIndex = 0) {
    // Artificial lightweight delay to give an AI-assisted generation feel
    await new Promise(resolve => setTimeout(resolve, 450));
    return generateApplicationText(data, variantIndex);
  }

  // Export to window
  window.SmartLeaveGenerator = {
    REASONS_BY_TYPE,
    formatDateNatural,
    calculateDays,
    getLoggedInEmployee,
    validateInputs,
    generateApplicationText,
    generateApplication
  };
})();
