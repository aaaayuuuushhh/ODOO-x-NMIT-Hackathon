/**
 * DAYFLOW HRMS — Employee Profile API Service
 */

const EmployeeAPI = {
  async getProfile() {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/employee/profile");
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.currentEmployee);
  },

  async updateProfile(updates) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/employee/profile", {
        method: "PUT",
        body: updates
      });
    }

    const state = DayflowStore.loadState();

    if (updates.phone) {
      state.currentEmployee.phone = updates.phone;
    }
    if (updates.address) {
      state.currentEmployee.address = updates.address;
    }

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: "Profile Updated",
      desc: "Updated personal contact and address information",
      time: "Just now",
      icon: "user-edit",
      type: "profile"
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(state.currentEmployee);
  },

  async updateAvatar(dataUrl) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/employee/avatar", {
        method: "POST",
        body: { avatar: dataUrl }
      });
    }

    const state = DayflowStore.loadState();
    state.currentEmployee.profilePicture = dataUrl;

    // Update active session user avatar if exists
    const session = AuthAPI.getCurrentSession();
    if (session && session.user) {
      session.user.avatar = dataUrl;
      localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(session));
    }

    // Add activity log
    state.activities.unshift({
      id: Date.now(),
      title: "Profile Picture Changed",
      desc: "Uploaded and saved a new employee profile picture",
      time: "Just now",
      icon: "image",
      type: "profile"
    });

    DayflowStore.saveState(state);
    return DayflowAPI.mockResponse(state.currentEmployee);
  }
};

window.EmployeeAPI = EmployeeAPI;
