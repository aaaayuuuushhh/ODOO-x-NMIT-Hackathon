/**
 * DAYFLOW / DEMURE HRMS — HR Navigation Engine & Header Switcher Component
 */

document.addEventListener("DOMContentLoaded", () => {
  initHRNavigation();
});

function initHRNavigation() {
  renderHRNavigation();
}

function renderHRNavigation() {
  const sidebarContainer = document.getElementById("dayflow-sidebar");
  const headerContainer = document.getElementById("dayflow-header");

  const state = DayflowStore.loadState();
  const hrUser = state.hrUser;
  const employees = state.employees || [];
  const selectedEmpId = state.selectedEmployeeId || "EMP002";
  const currentPath = window.location.pathname;

  // Render Persistent HR Sidebar (#181920)
  if (sidebarContainer) {
    const hrNavItems = [
      { key: "dashboard", label: "HR Dashboard", link: "hr-dashboard.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>` },
      { key: "employees", label: "Employees", link: "hr-employees.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>` },
      { key: "attendance", label: "Attendance", link: "hr-attendance.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>` },
      { key: "leave", label: "Leave Requests", link: "hr-leave.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>` },
      { key: "payroll", label: "Payroll", link: "hr-payroll.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>` },
      { key: "reports", label: "Reports", link: "hr-reports.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>` },
      { key: "notifications", label: "Notifications", link: "hr-notifications.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>` },
      { key: "settings", label: "Settings", link: "hr-settings.html", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>` }
    ];

    sidebarContainer.innerHTML = `
      <div class="h-full flex flex-col justify-between p-4 bg-[#181920] text-white">
        <div>
          <!-- Logo & Brand Header -->
          <div class="flex items-center justify-between px-3 py-4 mb-4 border-b border-slate-800">
            <a href="hr-dashboard.html" class="flex items-center gap-3">
              <span class="font-black text-xl tracking-tight text-white block">DAYFLOW</span>
            </a>
            <span class="text-[9px] font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">HR Admin</span>
          </div>

          <!-- Quick Search -->
          <div class="px-2 mb-4">
            <div class="relative">
              <input type="text" id="hr-sidebar-search" placeholder="Search employees..." oninput="handleSidebarSearch(this.value)" class="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 placeholder-slate-500 focus:outline-hidden">
              <svg class="w-4 h-4 text-slate-500 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
          </div>

          <!-- HR Navigation Menu Items -->
          <nav class="space-y-1">
            ${hrNavItems.map(item => {
              const isActive = currentPath.includes(item.link);
              return `
                <a href="${item.link}" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-150 text-xs font-bold ${isActive ? 'bg-white text-slate-950 font-extrabold shadow-md' : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'}">
                  <div class="flex items-center gap-3">
                    <svg class="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24">${item.icon}</svg>
                    <span>${item.label}</span>
                  </div>
                  ${isActive ? `<span class="w-1.5 h-1.5 rounded-full bg-purple-500"></span>` : ''}
                </a>
              `;
            }).join('')}
          </nav>
        </div>

        <!-- HR Admin Profile Footer & Logout -->
        <div class="pt-4 border-t border-slate-800">
          <div class="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900 border border-slate-800 mb-3">
            <img src="${hrUser.avatar}" alt="${hrUser.name}" class="w-9 h-9 rounded-full object-cover ring-2 ring-purple-500">
            <div class="flex-1 min-w-0">
              <h5 class="text-xs font-extrabold text-white truncate">${hrUser.name}</h5>
              <p class="text-[10px] text-purple-400 truncate font-semibold">${hrUser.role}</p>
            </div>
          </div>
          <button onclick="handleHRLogout()" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white transition-all text-xs font-bold">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            <span>Log Out HR</span>
          </button>
        </div>
      </div>
    `;
  }

  // Render Top Dark Header Bar (#121319) with Employee Switcher Selector
  if (headerContainer) {
    headerContainer.innerHTML = `
      <header class="bg-[#121319] text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          
          <div class="flex items-center gap-6">
            <button onclick="toggleMobileSidebar()" class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>

            <div class="flex items-center gap-4">
              <span class="font-extrabold text-sm tracking-wider text-white">DAYFLOW</span>
              <span class="text-slate-700 text-xs">|</span>
              
              <!-- HR Employee Selector / Switcher Dropdown (Matching PRD & PDF) -->
              <div class="flex items-center gap-2 bg-slate-900/90 border border-slate-700 px-3 py-1 rounded-xl">
                <span class="text-[10px] font-extrabold uppercase text-purple-400">Target Employee:</span>
                <select onchange="DayflowState.setSelectedEmployee(this.value)" class="bg-transparent text-xs font-bold text-white focus:outline-hidden cursor-pointer">
                  ${employees.map(emp => `
                    <option value="${emp.id}" ${emp.id === selectedEmpId ? 'selected' : ''} class="bg-slate-900 text-white">
                      ${emp.name} (${emp.id}) — ${emp.department}
                    </option>
                  `).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-4">
            <div class="hidden sm:flex items-center gap-1 text-xs font-bold text-slate-400">
              <span class="text-white">EN</span>
              <span>/</span>
              <span class="hover:text-white cursor-pointer">KOR</span>
            </div>

            <!-- HR Officer Profile Badge -->
            <div class="flex items-center gap-2 pl-3 border-l border-slate-800">
              <img src="${hrUser.avatar}" alt="${hrUser.name}" class="w-7 h-7 rounded-full object-cover ring-2 ring-purple-500">
              <div class="hidden sm:block text-left">
                <span class="text-xs font-bold text-white block leading-tight">${hrUser.name}</span>
                <span class="text-[9px] text-purple-400 font-semibold block leading-tight">HR Administrator</span>
              </div>
            </div>
          </div>

        </div>
      </header>
    `;
  }
}

function handleSidebarSearch(query) {
  if (!query || query.trim().length === 0) return;
  const employees = DayflowState.getEmployees();
  const match = employees.find(e => 
    e.name.toLowerCase().includes(query.toLowerCase()) || 
    e.id.toLowerCase().includes(query.toLowerCase()) ||
    e.department.toLowerCase().includes(query.toLowerCase())
  );
  if (match) {
    DayflowState.setSelectedEmployee(match.id);
  }
}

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
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast-item flex items-start gap-3 p-4 rounded-2xl border glass-card animate-slide-right max-w-md shadow-xl transition-all duration-300 transform fixed bottom-4 right-4 z-50 bg-slate-900 text-white border-slate-700`;

  toast.innerHTML = `
    <div class="flex-1 min-w-0">
      ${title ? `<h5 class="font-extrabold text-xs mb-0.5 text-purple-400">${title}</h5>` : ""}
      <p class="text-xs font-semibold leading-snug text-slate-200">${message}</p>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function handleHRLogout() {
  try {
    localStorage.removeItem("DAYFLOW_SESSION");
  } catch (e) {}

  try {
    if (typeof AuthAPI !== "undefined" && AuthAPI.logout) {
      AuthAPI.logout();
    }
  } catch (e) {}

  const targetUrl = window.location.pathname.includes("/pages/") ? "hr-login.html" : "pages/hr-login.html";
  window.location.href = targetUrl;
}

if (!window.showToast) window.showToast = showToast;
window.handleHRLogout = handleHRLogout;
window.handleSidebarSearch = handleSidebarSearch;
