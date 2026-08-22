/**
 * DAYFLOW HRMS — Central API Configuration & Abstract Service Adapter
 * Seamlessly toggles between Client Mock Engine and Flask REST API.
 */

const API_CONFIG = {
  USE_MOCK: true, // Set to false when Flask backend is live at /api/v1
  BASE_URL: "http://localhost:5000/api/v1",
  TIMEOUT_MS: 15000,
  MOCK_DELAY_MS: 200
};

// Generic HTTP fetch abstraction for future Flask API integration
async function request(endpoint, options = {}) {
  if (API_CONFIG.USE_MOCK) {
    throw new Error("Mock mode is enabled. Use mock implementation methods.");
  }

  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  const token = localStorage.getItem("DAYFLOW_AUTH_TOKEN");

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
      throw new Error(data.message || `API Error (${response.status})`);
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
