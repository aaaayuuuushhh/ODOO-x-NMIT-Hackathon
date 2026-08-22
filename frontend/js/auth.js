/**
 * DAYFLOW HRMS — Authentication Logic Controller (HR & Employee)
 */

document.addEventListener("DOMContentLoaded", () => {
  setupPasswordToggles();
  setupEmployeeLoginForm();
  setupHRLoginForm();
});

function setupPasswordToggles() {
  const toggles = document.querySelectorAll(".pwd-toggle-btn");
  toggles.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (input) {
        const isPassword = input.type === "password";
        input.type = isPassword ? "text" : "password";
        btn.innerHTML = isPassword
          ? `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.03 10.03 0 013.122-.876c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m-1.748-1.748a3 3 0 11-4.243-4.243m4.242 4.242L3 3l18 18"/></svg>`
          : `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`;
      }
    });
  });
}

function setupEmployeeLoginForm() {
  const form = document.getElementById("employee-login-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("employee-email");
    const pwdInput = document.getElementById("employee-password");
    const submitBtn = document.getElementById("employee-submit-btn");
    const errorBox = document.getElementById("employee-error-box");

    const email = emailInput.value.trim();
    const password = pwdInput.value.trim();

    if (errorBox) errorBox.classList.add("hidden");

    // UI Loading state
    setButtonLoading(submitBtn, true, "Signing in...");

    try {
      const res = await AuthAPI.loginEmployee(email, password);
      showToast("Authentication successful! Redirecting...", "success", "Welcome back!");
      setTimeout(() => {
        window.location.href = "employee-dashboard.html";
      }, 600);
    } catch (err) {
      setButtonLoading(submitBtn, false, "Sign In to Employee Portal");
      if (errorBox) {
        errorBox.textContent = err.message || "Invalid credentials. Please check your email & password.";
        errorBox.classList.remove("hidden");
      }
      showToast(err.message || "Login failed", "error");
    }
  });
}

function setupHRLoginForm() {
  const form = document.getElementById("hr-login-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("hr-email");
    const pwdInput = document.getElementById("hr-password");
    const submitBtn = document.getElementById("hr-submit-btn");
    const errorBox = document.getElementById("hr-error-box");

    const email = emailInput.value.trim();
    const password = pwdInput.value.trim();

    if (errorBox) errorBox.classList.add("hidden");

    setButtonLoading(submitBtn, true, "Authenticating HR Admin...");

    try {
      const res = await AuthAPI.loginHR(email, password);
      showToast("HR Authentication successful! Redirecting...", "success", "HR Access Granted");
      setTimeout(() => {
        window.location.href = "employee-dashboard.html"; // Redirection to employee dashboard for Team Member 1 prototype
      }, 600);
    } catch (err) {
      setButtonLoading(submitBtn, false, "Sign In to HR Portal");
      if (errorBox) {
        errorBox.textContent = err.message || "Invalid HR credentials.";
        errorBox.classList.remove("hidden");
      }
      showToast(err.message || "HR Login failed", "error");
    }
  });
}

function setButtonLoading(btn, isLoading, text) {
  if (!btn) return;
  if (isLoading) {
    btn.disabled = true;
    btn.innerHTML = `
      <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span>${text}</span>
    `;
  } else {
    btn.disabled = false;
    btn.innerHTML = `<span>${text}</span>`;
  }
}

function fillDemoEmployeeCredentials() {
  const email = document.getElementById("employee-email");
  const pwd = document.getElementById("employee-password");
  if (email) email.value = "employee@dayflow.demo";
  if (pwd) pwd.value = "demo123";
}

function fillDemoHRCredentials() {
  const email = document.getElementById("hr-email");
  const pwd = document.getElementById("hr-password");
  if (email) email.value = "hr.admin@dayflow.demo";
  if (pwd) pwd.value = "hradmin123";
}

window.fillDemoEmployeeCredentials = fillDemoEmployeeCredentials;
window.fillDemoHRCredentials = fillDemoHRCredentials;
