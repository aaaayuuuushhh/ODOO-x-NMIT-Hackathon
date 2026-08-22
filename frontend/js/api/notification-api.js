/**
 * DAYFLOW HRMS — HR Notification API Service
 */

const NotificationAPI = {
  async getNotifications() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/notifications");
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.notifications || []);
  },

  async markAsRead(id) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request(`/notifications/${id}/read`, { method: "PATCH" });
    }
    const state = DayflowStore.loadState();
    const item = state.notifications.find(n => n.id === id);
    if (item) item.read = true;
    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(item);
  },

  async markAllAsRead() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/notifications/read-all", { method: "PATCH" });
    }
    const state = DayflowStore.loadState();
    state.notifications.forEach(n => n.read = true);
    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse({ markedAll: true });
  }
};

window.NotificationAPI = NotificationAPI;
