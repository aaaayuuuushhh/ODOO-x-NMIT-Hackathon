/**
 * DAYFLOW HRMS — Central API Configuration & Abstract Service Adapter
 * Seamlessly toggles between Client Mock Engine and Flask REST API.
 */

const API_CONFIG = {
  USE_MOCK: false, // Live Flask backend integration active at /api/v1
  BASE_URL: "http://localhost:5000/api/v1",
  TIMEOUT_MS: 15000,
  MOCK_DELAY_MS: 200
};

// Generic HTTP fetch abstraction for Flask API integration
async function request(endpoint, options = {}) {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  let token = localStorage.getItem("DAYFLOW_AUTH_TOKEN");
  if (!token) {
    const rawSession = localStorage.getItem("DAYFLOW_SESSION");
    if (rawSession) {
      try {
        const session = JSON.parse(rawSession);
        token = session ? session.token : null;
      } catch (e) {}
    }
  }

  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    method: options.method || "GET",
    headers,
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) {
      const msg = data.message || (data.details ? JSON.stringify(data.details) : `API Error (${response.status})`);
      throw new Error(msg);
    }
    return data;
  } catch (error) {
    console.error(`[API Call Failed] ${options.method || 'GET'} ${url}`, error);
    throw error;
  }
}

// Simulated latency helper for mock API calls
function mockResponse(data, shouldFail = false, errorMessage = "Request failed") {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error(errorMessage));
      } else {
        resolve({ success: true, data });
      }
    }, API_CONFIG.MOCK_DELAY_MS);
  });
}

window.DayflowAPI = {
  config: API_CONFIG,
  request,
  mockResponse
};

