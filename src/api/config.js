// API Configuration - All requests go through API Gateway (port 3000)
// The gateway handles CORS and routes to appropriate services

const GATEWAY_BASE = 'http://localhost:3000'; 

export const API_CONFIG = {
  // Catalog Service - Content metadata, categories, carousels (via gateway)
  CATALOG_BASE: `${GATEWAY_BASE}/api/v1`,

  // Video Ingestion Service - Video/poster metadata (via gateway)
  INGESTION_BASE: `${GATEWAY_BASE}/api/media`,

  // Streaming Service - HLS video streaming (via gateway)
  STREAMING_BASE: `${GATEWAY_BASE}/api/stream`,
};

// Token storage key
const TOKEN_KEY = 'streamlyx-auth-token';

// Get stored token
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

// Set token (call this after login or set manually for development)
export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

// Helper to handle API responses
export const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.text().catch(() => 'Unknown error');
    throw new Error(error || `HTTP ${response.status}`);
  }
  return response.json();
};

// Helper for GET requests with auth
export const apiGet = async (url) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
  });
  return handleResponse(response);
};

// Helper for POST requests with auth
export const apiPost = async (url, data) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

// Login helper - call this to get a token
export const login = async (email, password) => {
  const response = await fetch(`${GATEWAY_BASE}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ email, password }),
  });

  const data = await handleResponse(response);
  if (data.token) {
    setToken(data.token);
  }
  return data;
};
