/**
 * DAYFLOW HRMS — Employee Profile API Service
 */

const EmployeeAPI = {
  async getProfile() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/employees/me");
      const emp = res.data;
      const formatted = {
        id: emp.employee_id || emp.id,
        uuid: emp.id,
        name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        phone: emp.phone || "",
        address: emp.address || "",
        dob: emp.date_of_birth || "",
        joiningDate: emp.joining_date || "",
        department: emp.department || "Engineering",
        designation: emp.designation || "Employee",
        profilePicture: emp.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
      };
      return { success: true, data: formatted };
    }
    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.currentEmployee);
  },

  async updateProfile(updates) {
    if (!API_CONFIG.USE_MOCK) {
      const payload = {};
      if (updates.phone !== undefined) payload.phone = updates.phone;
      if (updates.address !== undefined) payload.address = updates.address;
      if (updates.firstName !== undefined) payload.first_name = updates.firstName;
      if (updates.lastName !== undefined) payload.last_name = updates.lastName;

      const res = await DayflowAPI.request("/employees/me", {
        method: "PUT",
        body: payload
      });
      const emp = res.data;
      const formatted = {
        id: emp.employee_id || emp.id,
        uuid: emp.id,
        name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        phone: emp.phone || "",
        address: emp.address || "",
        dob: emp.date_of_birth || "",
        joiningDate: emp.joining_date || "",
        department: emp.department || "Engineering",
        designation: emp.designation || "Employee",
        profilePicture: emp.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
      };
      return { success: true, data: formatted };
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
      const res = await DayflowAPI.request("/employees/me", {
        method: "PUT",
        body: { profile_picture: dataUrl }
      });
      const emp = res.data;
      const session = AuthAPI.getCurrentSession();
      if (session && session.user) {
        session.user.avatar = emp.profile_picture || dataUrl;
        localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(session));
      }
      return { success: true, data: { profilePicture: emp.profile_picture || dataUrl } };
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
  },

  async getAllEmployees() {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/employees?per_page=100");
      const list = res.data.items || res.data || [];
      const formatted = list.map(emp => ({
        id: emp.employee_id || emp.id,
        uuid: emp.id,
        name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        phone: emp.phone || "",
        department: emp.department || "General",
        designation: emp.designation || "Staff",
        status: emp.is_active ? "Present" : "Inactive",
        leaveStatus: "No Active Leave",
        joiningDate: emp.joining_date || "",
        profilePicture: emp.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
      }));
      return { success: true, data: formatted };
    }

    const state = DayflowStore.loadState();
    return DayflowAPI.mockResponse(state.employees);
  }
};

window.EmployeeAPI = EmployeeAPI;
