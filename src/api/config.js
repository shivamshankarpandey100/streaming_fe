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
    // Return empty array for 404s on list endpoints (no data yet)
    if (response.status === 404) {
      const url = response.url || '';
      // These endpoints return 404 when empty, not an error
      if (
        url.includes('/carousel') ||
        url.includes('/content') ||
        url.includes('/categories') ||
        url.includes('/videos') ||
        url.includes('/drafts')
      ) {
        return [];
      }
    }
    const error = await response.text().catch(() => 'Unknown error');
    throw new Error(error || `HTTP ${response.status}`);
  }

  // Handle empty responses
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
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

// Helper for PUT requests with auth
export const apiPut = async (url, data) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

// Helper for PATCH requests with auth
export const apiPatch = async (url, data) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'PATCH',
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
  return handleResponse(response);
};

// Helper for DELETE requests with auth
export const apiDelete = async (url) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'DELETE',
    headers,
  });

  if (response.status === 204) {
    return null; // No content on successful delete
  }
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
