/**
 * DAYFLOW / DEMURE HRMS — Common Utilities, Toast Manager & Navigation Engine
 * Aligned 1:1 with Demure PDF Design
 */

document.addEventListener("DOMContentLoaded", () => {
  initDayflowApp();
});

function initDayflowApp() {
  ensureToastContainer();
  renderNavigation();
  updateLiveDates();
}

/**
 * Toast Notification System
 */
function ensureToastContainer() {
  if (!document.getElementById("toast-container")) {
    const container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
}

function showToast(message, type = "info", title = "") {
  ensureToastContainer();
  const container = document.getElementById("toast-container");

  const toast = document.createElement("div");
  toast.className = `toast-item flex items-start gap-3 p-4 rounded-2xl border glass-card animate-slide-right max-w-md shadow-xl transition-all duration-300 transform`;

  let iconSvg = "";
  let borderClass = "";

  switch (type) {
    case "success":
      borderClass = "border-emerald-200 bg-emerald-50/95 text-emerald-950";
      iconSvg = `<div class="p-1.5 rounded-lg bg-emerald-500 text-white shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                 </div>`;
      break;
    case "error":
      borderClass = "border-rose-200 bg-rose-50/95 text-rose-950";
      iconSvg = `<div class="p-1.5 rounded-lg bg-rose-500 text-white shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
                 </div>`;
      break;
    default:
      borderClass = "border-slate-200 bg-white/95 text-slate-900";
      iconSvg = `<div class="p-1.5 rounded-lg bg-slate-900 text-white shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                 </div>`;
  }

  toast.className += ` ${borderClass}`;
  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-1 pr-2">
      ${title ? `<h4 class="font-bold text-xs uppercase tracking-wider mb-0.5">${title}</h4>` : ''}
      <p class="text-xs font-semibold leading-relaxed">${message}</p>
    </div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-600 p-1">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-x-4");
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/**
 * Sidebar and Navigation Engine
 */
function renderNavigation() {
  const sidebarContainer = document.getElementById("dayflow-sidebar");
  const headerContainer = document.getElementById("dayflow-header");

  const state = DayflowStore.loadState();
  const employee = state.currentEmployee || (state.employees && state.employees[0]) || {
    id: "EMP001",
    name: "Aayush Sharma",
    email: "aayush.sharma@dayflow.demo",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    department: "Engineering & Technology"
  };
  const currentPath = window.location.pathname;

  // Render Sidebar (Matching DEMURE dark sidebar)
  if (sidebarContainer) {
    const navItems = [
      { key: "dashboard", label: "Dashboard", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>`, link: "employee-dashboard.html" },
      { key: "profile", label: "Employee Profile", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>`, link: "employee-profile.html" },
      { key: "attendance", label: "Employee Attendance", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>`, link: "employee-attendance.html" },
      { key: "leave", label: "HR Leave Management", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>`, link: "employee-leave.html" },
      { key: "payroll", label: "Payroll Overview", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>`, link: "employee-profile.html" }
    ];

    sidebarContainer.innerHTML = `
      <div class="h-full flex flex-col justify-between p-4 bg-[#181920] text-white">
        <div>
          <!-- DEMURE Branding -->
          <div class="flex items-center justify-between px-3 py-4 mb-4 border-b border-slate-800/80">
            <a href="employee-dashboard.html" class="flex items-center gap-3">
              <span class="font-black text-xl tracking-tight text-white block">DEMURE</span>
            </a>
            <span class="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">DEMURE corp</span>
          </div>

          <!-- Search Input -->
          <div class="px-2 mb-4">
            <div class="relative">
              <input type="text" placeholder="Search..." class="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 placeholder-slate-500 focus:outline-hidden">
              <svg class="w-4 h-4 text-slate-500 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
          </div>

          <!-- Navigation Items -->
          <nav class="space-y-1">
            ${navItems.map(item => {
              const isActive = currentPath.includes(item.link);
              return `
                <a href="${item.link}" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-150 text-xs font-bold ${isActive ? 'bg-white text-slate-950 font-extrabold shadow-md' : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'}">
                  <div class="flex items-center gap-3">
                    <svg class="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24">${item.icon}</svg>
                    <span>${item.label}</span>
                  </div>
                  ${isActive ? `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>` : ''}
                </a>
              `;
            }).join('')}
          </nav>
        </div>

        <!-- User Profile Footer -->
        <div class="pt-4 border-t border-slate-800/80">
          <div class="flex items-center gap-3 p-2 rounded-xl bg-slate-900 border border-slate-800 mb-3">
            <img src="${employee.profilePicture}" alt="${employee.name}" class="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500">
            <div class="flex-1 min-w-0">
              <h5 class="text-xs font-extrabold text-white truncate">${employee.name}</h5>
              <p class="text-[10px] text-slate-400 truncate">catherine@work.com</p>
            </div>
          </div>
          <button onclick="handleGlobalLogout()" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white transition-all text-xs font-bold">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            <span>Log Out</span>
          </button>
        </div>
      </div>
    `;
  }

  // Render Top Header (Dark Header #121319)
  if (headerContainer) {
    headerContainer.innerHTML = `
      <header class="bg-[#121319] text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          
          <div class="flex items-center gap-6">
            <button onclick="toggleMobileSidebar()" class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>

            <div class="flex items-center gap-4">
              <span class="font-extrabold text-sm tracking-wider text-white">DEMURE</span>
              <span class="text-slate-700 text-xs">|</span>
              <div class="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-400">
                <span class="hover:text-white cursor-pointer transition-colors">DECANT Trade ▾</span>
                <span class="hover:text-white cursor-pointer transition-colors">DECANT Exhibition ▾</span>
                <span class="hover:text-white cursor-pointer transition-colors">DECANT Payment ▾</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-4">
            <div class="hidden sm:flex items-center gap-1 text-xs font-bold text-slate-400">
              <span class="text-white">KOR</span>
              <span>/</span>
              <span class="hover:text-white cursor-pointer">EN</span>
            </div>

            <div class="flex items-center gap-2 pl-3 border-l border-slate-800">
              <img src="${employee.profilePicture}" alt="${employee.name}" class="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-500">
              <div class="hidden sm:block text-left">
                <span class="text-xs font-bold text-white block leading-tight">${employee.name}</span>
                <span class="text-[9px] text-slate-400 block leading-tight">catherine@work.com</span>
              </div>
            </div>
          </div>

        </div>
      </header>
    `;
  }
}

function updateLiveDates() {
  const el = document.getElementById("header-live-date");
  if (el) {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    el.textContent = `${now.toLocaleDateString('en-US', options)}`;
  }
}

function toggleMobileSidebar() {
  const sb = document.getElementById("dayflow-sidebar");
  if (sb) {
    sb.classList.toggle("hidden");
    sb.classList.toggle("fixed");
    sb.classList.toggle("inset-0");
    sb.classList.toggle("z-50");
  }
}

async function handleGlobalLogout() {
  await AuthAPI.logout();
  showToast("Logged out successfully.", "info");
  setTimeout(() => {
    window.location.href = "employee-login.html";
  }, 400);
}

window.showToast = showToast;
window.handleGlobalLogout = handleGlobalLogout;
window.toggleMobileSidebar = toggleMobileSidebar;
