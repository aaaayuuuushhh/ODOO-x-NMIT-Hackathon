/**
 * DAYFLOW / DEMURE HRMS — HR Notifications Controller
 */

let filterUnreadOnly = false;

document.addEventListener("DOMContentLoaded", () => {
  initHRNotifications();
});

async function initHRNotifications() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "HR Notifications";

  await renderNotificationsList();
}

async function renderNotificationsList() {
  const res = await NotificationAPI.getNotifications();
  let list = res.data || [];
  const container = document.getElementById("hr-notif-list");

  if (!container) return;

  if (filterUnreadOnly) {
    list = list.filter(n => !n.read);
  }

  if (list.length === 0) {
    container.innerHTML = `<div class="p-8 text-center text-xs text-slate-400">No notifications found for this view.</div>`;
    return;
  }

  container.innerHTML = list.map(n => `
    <div class="p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${n.read ? 'bg-slate-50 border-slate-200/60' : 'bg-purple-50/70 border-purple-200'}">
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-xl ${n.read ? 'bg-slate-200 text-slate-600' : 'bg-purple-600 text-white'} flex items-center justify-center font-bold shrink-0">
          🔔
        </div>
        <div>
          <h4 class="text-xs font-extrabold text-slate-900">${n.title}</h4>
          <p class="text-xs text-slate-600 mt-0.5">${n.message}</p>
          <span class="text-[10px] text-slate-400 mt-1 block">${n.time}</span>
        </div>
      </div>

      ${!n.read ? `
        <button onclick="handleMarkSingleRead(${n.id})" class="px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-purple-700 font-bold text-[11px] hover:bg-purple-600 hover:text-white transition-all shrink-0">
          Mark Read
        </button>
      ` : `
        <span class="text-[10px] text-slate-400 font-semibold shrink-0">Read</span>
      `}
    </div>
  `).join('');
}

async function handleMarkSingleRead(id) {
  await NotificationAPI.markAsRead(id);
  showToast("Notification marked as read.", "success");
  await renderNotificationsList();
}

async function handleMarkAllRead() {
  await NotificationAPI.markAllAsRead();
  showToast("All notifications marked as read.", "success");
  await renderNotificationsList();
}

function toggleUnreadFilter() {
  filterUnreadOnly = !filterUnreadOnly;
  renderNotificationsList();
}

window.handleMarkSingleRead = handleMarkSingleRead;
window.handleMarkAllRead = handleMarkAllRead;
window.toggleUnreadFilter = toggleUnreadFilter;
