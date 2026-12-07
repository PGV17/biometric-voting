import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3000/api";

// Token storage keys
const TOKEN_KEYS = {
  VOTER_ACCESS: 'voterAccessToken',
  VOTER_REFRESH: 'voterRefreshToken',
  ADMIN_ACCESS: 'adminAccessToken',
  ADMIN_REFRESH: 'adminRefreshToken',
};

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper to get stored tokens
const getTokens = (isAdmin = false) => {
  const accessKey = isAdmin ? TOKEN_KEYS.ADMIN_ACCESS : TOKEN_KEYS.VOTER_ACCESS;
  const refreshKey = isAdmin ? TOKEN_KEYS.ADMIN_REFRESH : TOKEN_KEYS.VOTER_REFRESH;
  return {
    accessToken: localStorage.getItem(accessKey),
    refreshToken: localStorage.getItem(refreshKey),
  };
};

// Helper to store tokens
const storeTokens = (tokens, isAdmin = false) => {
  const accessKey = isAdmin ? TOKEN_KEYS.ADMIN_ACCESS : TOKEN_KEYS.VOTER_ACCESS;
  const refreshKey = isAdmin ? TOKEN_KEYS.ADMIN_REFRESH : TOKEN_KEYS.VOTER_REFRESH;
  if (tokens.accessToken) localStorage.setItem(accessKey, tokens.accessToken);
  if (tokens.refreshToken) localStorage.setItem(refreshKey, tokens.refreshToken);
};

// Helper to clear tokens
const clearTokens = (isAdmin = false) => {
  const accessKey = isAdmin ? TOKEN_KEYS.ADMIN_ACCESS : TOKEN_KEYS.VOTER_ACCESS;
  const refreshKey = isAdmin ? TOKEN_KEYS.ADMIN_REFRESH : TOKEN_KEYS.VOTER_REFRESH;
  localStorage.removeItem(accessKey);
  localStorage.removeItem(refreshKey);
};

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor for handling errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Don't handle auth endpoints or retry requests
    if (originalRequest.url?.startsWith("/auth") || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Determine if this is an admin request
    const isAdmin = originalRequest.url?.startsWith("/admins");
    const { refreshToken } = getTokens(isAdmin);

    // If we get a 401 and have a refresh token, try to refresh
    if (error.response?.status === 401 && refreshToken && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for the refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        
        storeTokens({ accessToken, refreshToken: newRefreshToken }, isAdmin);
        
        processQueue(null, accessToken);
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens(isAdmin);
        window.location.href = isAdmin ? "/admin/login" : "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // For other 401s or if no refresh token, clear and redirect
    if (error.response?.status === 401) {
      clearTokens(isAdmin);
      window.location.href = isAdmin ? "/admin/login" : "/login";
    }

    return Promise.reject(error);
  }
);

// Request interceptor for adding auth tokens
api.interceptors.request.use((config) => {
  // Skip token handling for auth endpoints
  if (config.url?.startsWith("/auth")) {
    return config;
  }

  // Check if the request is for admin endpoints
  const isAdmin = config.url?.startsWith("/admins");
  const { accessToken } = getTokens(isAdmin);
  
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Authentication APIs
export const registerAdmin = (adminData) =>
  api.post("/auth/admin/register", adminData);
export const loginAdmin = (credentials) =>
  api.post("/auth/admin/login", credentials);
export const registerVoter = (voterData) =>
  api.post("/auth/register", voterData);
export const validateVoterCredentials = (credentials) =>
  api.post("/auth/validate-credentials", credentials);
export const loginVoter = (credentials) =>
  api.post("/auth/login", credentials);
export const refreshToken = (refreshToken) =>
  api.post("/auth/refresh", { refreshToken });
export const logout = () =>
  api.post("/auth/logout");

// Voter APIs
export const getVoterProfile = () => api.get("/voters/profile");
export const updateVoterProfile = (profileData) =>
  api.put("/voters/profile", profileData);
export const updateVoterBiometrics = (biometricData) =>
  api.put("/voters/biometrics", biometricData);
export const getElections = () => api.get("/voters/elections");
export const getElectionById = (id) => api.get(`/voters/elections/${id}`);
export const castVote = (voteData) => api.post("/voters/vote", voteData);

// Admin APIs
export const getAdminProfile = () => api.get("/admins/profile");
export const getAdminStats = () => api.get("/admins/stats");
export const getAuditLogTypes = () => api.get("/admins/audit-log-types");
export const getAuditLogs = (
  page = 1,
  limit = 10,
  actionType = "",
  search = ""
) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  if (actionType) {
    params.append("actionType", actionType);
  }
  if (search) {
    params.append("search", search);
  }
  return api.get(`/admins/audit-logs?${params.toString()}`);
};
export const getVoters = (page = 1, limit = 10, search = "", sortBy = "registrationDate", sortOrder = "desc") => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  if (search) {
    params.append("search", search);
  }
  if (sortBy) {
    params.append("sortBy", sortBy);
  }
  if (sortOrder) {
    params.append("sortOrder", sortOrder);
  }
  return api.get(`/admins/voters?${params.toString()}`);
};

export const getVoterDetails = (voterId) => api.get(`/admins/voters/${voterId}`);

// Election Management APIs
export const createElection = (electionData) => api.post("/admins/elections", electionData);
export const getAllElections = () => api.get("/admins/elections");
export const updateElection = (electionId, electionData) =>
  api.put(`/admins/elections/${electionId}`, electionData);
export const deleteElection = (electionId) =>
  api.delete(`/admins/elections/${electionId}`);
export const updateElectionStatus = (electionId, status) =>
  api.put(`/admins/elections/${electionId}/status`, { status });
export const getElectionResults = (electionId) =>
  api.get(`/admins/elections/${electionId}/results`);

// Candidate Management APIs
export const addCandidate = (electionId, candidateData) =>
  api.post(`/admins/elections/${electionId}/candidates`, candidateData);
export const updateCandidate = (candidateId, candidateData) =>
  api.put(`/admins/candidates/${candidateId}`, candidateData);
export const deleteCandidate = (candidateId) =>
  api.delete(`/admins/candidates/${candidateId}`);

// Token management utilities
export const tokenUtils = {
  getVoterTokens: () => getTokens(false),
  getAdminTokens: () => getTokens(true),
  storeVoterTokens: (tokens) => storeTokens(tokens, false),
  storeAdminTokens: (tokens) => storeTokens(tokens, true),
  clearVoterTokens: () => clearTokens(false),
  clearAdminTokens: () => clearTokens(true),
};

// Error handling utility
export const handleApiError = (error) => {
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    const dataMessage =
      typeof error.response.data === "object" && error.response.data !== null
        ? error.response.data.message
        : undefined;
    return {
      message: dataMessage || error.message || "An error occurred",
      status: error.response.status,
      data: error.response.data,
    };
  } else if (error.request) {
    // The request was made but no response was received
    return {
      message:
        "Cannot connect to server. Please ensure the backend server is running and try again.",
      status: 0,
    };
  } else {
    // Something happened in setting up the request that triggered an Error
    return {
      message: error.message || "An unexpected error occurred",
      status: 0,
    };
  }
};

export default api;