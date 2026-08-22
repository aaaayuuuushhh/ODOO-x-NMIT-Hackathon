/**
 * DAYFLOW HRMS — HR Notification API Service
 */

const NotificationAPI = {
  async getNotifications() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/notifications?per_page=50");
      const items = (res.data && res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
      const list = items.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.is_read,
        time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"
      }));
      return { success: true, data: list };
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.notifications || []);
  },

  async markAsRead(id) {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request(`/notifications/${id}/read`, { method: "PUT" });
      return { success: true, data: res.data };
    }
    const state = DayflowStore.loadState();
    const item = state.notifications.find(n => n.id === id);
    if (item) item.read = true;
    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(item);
  },

  async markAllAsRead() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/notifications/read-all", { method: "PUT" });
      return { success: true, data: { markedAll: true } };
    }
    const state = DayflowStore.loadState();
    state.notifications.forEach(n => n.read = true);
    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse({ markedAll: true });
  }
};

window.NotificationAPI = NotificationAPI;
