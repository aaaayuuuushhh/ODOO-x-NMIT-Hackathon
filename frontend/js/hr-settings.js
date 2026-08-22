/**
 * DAYFLOW / DEMURE HRMS — HR Settings Controller
 */

document.addEventListener("DOMContentLoaded", () => {
  initHRSettings();
});

function initHRSettings() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "HR Settings & Preferences";

  const form = document.getElementById("hr-settings-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("HR Settings saved successfully!", "success", "Settings Saved");
    });
  }
}
