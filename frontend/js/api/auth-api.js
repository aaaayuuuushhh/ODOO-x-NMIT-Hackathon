/**
 * DAYFLOW HRMS — Authentication API Service
 */

const AuthAPI = {
  async loginEmployee(email, password) {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/auth/login", {
        method: "POST",
        body: { identifier: email, password }
      });
      const userData = res.data.user;

      // Enforce portal separation: employee portal is for EMPLOYEE role only
      if (userData.role !== "EMPLOYEE") {
        throw new Error("This account has HR/Admin privileges. Please use the HR Portal to log in.");
      }

      const empData = userData.employee || {};
      const authPayload = {
        user: {
          id: userData.employee_id || userData.id,
          user_id: userData.id,
          name: empData.first_name ? `${empData.first_name} ${empData.last_name}` : userData.email,
          email: userData.email,
          role: userData.role,
          department: empData.department || "Engineering",
          designation: empData.designation || "",
          avatar: empData.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
          employee_id: empData.employee_id || userData.employee_id
        },
        token: res.data.access_token
      };

      // Clear any previous stale session before writing the new one
      localStorage.removeItem("DAYFLOW_SESSION");
      localStorage.removeItem("DAYFLOW_AUTH_TOKEN");
      localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(authPayload));
      localStorage.setItem("DAYFLOW_AUTH_TOKEN", res.data.access_token);
      return { success: true, data: authPayload };
    }

    // Mock fallback (disabled in production — USE_MOCK=false)
    return DayflowAPI.mockResponse(null, true, "Mock mode is disabled. Please configure the backend.");
  },

  async loginHR(email, password) {
    if (!API_CONFIG.USE_MOCK) {
      const res = await DayflowAPI.request("/auth/login", {
        method: "POST",
        body: { identifier: email, password }
      });
      const userData = res.data.user;

      // Enforce portal separation: HR portal is for HR and ADMIN roles only
      if (userData.role !== "HR" && userData.role !== "ADMIN") {
        throw new Error("Access denied. This account does not have HR or Admin privileges. Please use the Employee Portal.");
      }

      const empData = userData.employee || {};
      const authPayload = {
        user: {
          id: userData.employee_id || userData.id,
          user_id: userData.id,
          name: empData.first_name ? `${empData.first_name} ${empData.last_name}` : userData.email,
          email: userData.email,
          role: userData.role,
          department: empData.department || "Human Resources",
          designation: empData.designation || "HR Administrator",
          avatar: empData.profile_picture || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
          employee_id: empData.employee_id || userData.employee_id
        },
        token: res.data.access_token
      };

      // Clear any previous stale session before writing the new one
      localStorage.removeItem("DAYFLOW_SESSION");
      localStorage.removeItem("DAYFLOW_AUTH_TOKEN");
      localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(authPayload));
      localStorage.setItem("DAYFLOW_AUTH_TOKEN", res.data.access_token);
      return { success: true, data: authPayload };
    }

    // Mock fallback (disabled in production — USE_MOCK=false)
    return DayflowAPI.mockResponse(null, true, "Mock mode is disabled. Please configure the backend.");
  },

  async logout() {
    localStorage.removeItem("DAYFLOW_SESSION");
    localStorage.removeItem("DAYFLOW_AUTH_TOKEN");
    return DayflowAPI.mockResponse({ loggedOut: true });
  },

  getCurrentSession() {
    const raw = localStorage.getItem("DAYFLOW_SESSION");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
};

window.AuthAPI = AuthAPI;
