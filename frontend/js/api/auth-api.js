/**
 * DAYFLOW HRMS — Authentication API Service
 */

const AuthAPI = {
  async loginEmployee(email, password) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/auth/login", {
        method: "POST",
        body: { email, password, role: "employee" }
      });
    }

    // Mock Authentication Logic
    const state = DayflowStore.loadState();
    if (!email || !email.includes("@")) {
      return DayflowAPI.mockResponse(null, true, "Please enter a valid email address.");
    }
    if (!password || password.length < 4) {
      return DayflowAPI.mockResponse(null, true, "Password must be at least 4 characters.");
    }

    // Valid demo credentials or any valid email for testing
    const employee = state.currentEmployee;
    const authPayload = {
      user: {
        id: employee.id,
        name: employee.name,
        email: email,
        role: "EMPLOYEE",
        avatar: employee.profilePicture,
        department: employee.department
      },
      token: "mock-jwt-employee-token-998822"
    };

    localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(authPayload));
    return DayflowAPI.mockResponse(authPayload);
  },

  async loginHR(email, password) {
    if (!API_CONFIG.USE_MOCK) {
      return DayflowAPI.request("/auth/login", {
        method: "POST",
        body: { email, password, role: "hr" }
      });
    }

    // Mock HR Login Logic
    const state = DayflowStore.loadState();
    if (!email || !email.includes("@")) {
      return DayflowAPI.mockResponse(null, true, "Please enter a valid email address.");
    }
    if (!password || password.length < 4) {
      return DayflowAPI.mockResponse(null, true, "Password must be at least 4 characters.");
    }

    const hr = state.hrUser;
    const authPayload = {
      user: {
        id: hr.id,
        name: hr.name,
        email: email,
        role: "HR",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        department: hr.department
      },
      token: "mock-jwt-hr-token-112233"
    };

    localStorage.setItem("DAYFLOW_SESSION", JSON.stringify(authPayload));
    return DayflowAPI.mockResponse(authPayload);
  },

  async logout() {
    localStorage.removeItem("DAYFLOW_SESSION");
    if (!API_CONFIG.USE_MOCK) {
      await DayflowAPI.request("/auth/logout", { method: "POST" });
    }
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
