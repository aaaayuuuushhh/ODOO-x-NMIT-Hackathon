/**
 * DAYFLOW HRMS — Real-Time Email Outbox Widget
 * Displays live email notifications dispatched by the backend.
 */

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    injectEmailOutboxButton();
  });

  function injectEmailOutboxButton() {
    if (document.getElementById("email-outbox-btn")) return;

    const btn = document.createElement("button");
    btn.id = "email-outbox-btn";
    btn.className = "fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold text-xs px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer border border-white/20";
    btn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
      </svg>
      <span>📬 Sent Emails Outbox</span>
    `;

    btn.addEventListener("click", openEmailOutboxModal);
    document.body.appendChild(btn);
  }

  async function openEmailOutboxModal() {
    let modal = document.getElementById("email-outbox-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "email-outbox-modal";
      modal.className = "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh] border border-slate-100">
        <div class="bg-slate-900 text-white p-4 px-6 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              📬
            </div>
            <div>
              <h3 class="font-extrabold text-sm">Dispatched Email Outbox</h3>
              <p class="text-[11px] text-slate-400">Real-time audit log of system email notifications</p>
            </div>
          </div>
          <button onclick="document.getElementById('email-outbox-modal').remove()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-sm font-bold transition-all">✕</button>
        </div>

        <div id="email-outbox-content" class="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50">
          <div class="text-center py-8 text-slate-400 text-xs font-semibold">Loading dispatched emails...</div>
        </div>

        <div class="p-4 px-6 bg-white border-t border-slate-100 flex items-center justify-between text-xs">
          <span class="text-slate-400 text-[11px]">Refreshes live on action</span>
          <button onclick="document.getElementById('email-outbox-modal').remove()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 transition-all">Close</button>
        </div>
      </div>
    `;

    try {
      const res = await fetch("http://localhost:5000/api/v1/auth/outbox");
      const json = await res.json();
      const emails = (json.data && Array.isArray(json.data)) ? json.data : [];

      const container = document.getElementById("email-outbox-content");
      if (!container) return;

      if (emails.length === 0) {
        container.innerHTML = `
          <div class="text-center py-12 text-slate-400 text-xs">
            <p class="font-bold text-slate-600 mb-1">No Sent Emails Yet</p>
            <p>Perform an action like logging in or applying for leave to trigger email dispatch.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = emails.slice().reverse().map(e => `
        <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200/80 hover:border-purple-300 transition-all">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">To: ${e.to}</span>
            <span class="text-[10px] text-slate-400 font-semibold">${e.sent_at ? e.sent_at.replace('T', ' ').substring(0, 19) : ''}</span>
          </div>
          <h4 class="font-extrabold text-slate-900 text-xs mb-1.5">${e.subject}</h4>
          <pre class="text-[11px] text-slate-600 font-sans whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-100">${e.body_text}</pre>
        </div>
      `).join('');

    } catch (err) {
      const container = document.getElementById("email-outbox-content");
      if (container) {
        container.innerHTML = `<div class="text-center py-8 text-rose-500 text-xs font-bold">Failed to load outbox: ${err.message}</div>`;
      }
    }
  }

  window.openEmailOutboxModal = openEmailOutboxModal;
})();
