import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const jobService = {
  getJobs: () => api.get('/jobs/'),
  getJob: (id) => api.get(`/jobs/${id}/`),
  createJob: (data) => api.post('/jobs/', data),
  updateJob: (id, data) => api.patch(`/jobs/${id}/`, data),
  deleteJob: (id) => api.delete(`/jobs/${id}/`),
};

export const applicationService = {
  getApplications: () => api.get('/applications/'),
  getApplication: (id) => api.get(`/applications/${id}/`),
  createApplication: (data) => api.post('/applications/', data),
  updateApplication: (id, data) => api.patch(`/applications/${id}/`, data),
  deleteApplication: (id) => api.delete(`/applications/${id}/`),
};

export const resumeService = {
  // Get all resumes (optionally filtered)
  getResumes: (isManual = null) => {
    const params = isManual !== null ? { is_manual: isManual } : {};
    return api.get('/resumes/list/', { params });
  },
  // Get profile (manual = true)
  getProfile: () => api.get('/resumes/profile/'),
  // Upload physical PDF
  uploadResume: (formData) => api.post('/resumes/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  // Save / update manual profile data
  saveManualResume: (data) => api.post('/resumes/save-manual/', data),
  // Update PDF resume metadata (ATS, projects, skills)
  updateResumeMeta: (id, data) => api.patch(`/resumes/metadata/${id}/`, data),
  // Delete resume
  deleteResume: (id) => api.delete(`/resumes/delete/${id}/`),
};

export const aiService = {
  generateMessage: (data) => api.post('/ai/generate-message/', data),
  parseJob: (data) => api.post('/ai/parse-job/', data),
  polishResumeField: (data) => api.post('/ai/generate-resume-field/', data),
};

export const authService = {
  login: (credentials) => api.post('/auth/login/', {
    email: credentials.email,
    password: credentials.password
  }),
  register: (userData) => api.post('/auth/register/', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },
};

export const communicationService = {
  getMails: () => api.get('/communications/mails/'),
  saveMail: (data) => api.post('/communications/mails/', data),
  updateMail: (id, data) => api.patch(`/communications/mails/${id}/`, data),
  deleteMail: (id) => api.delete(`/communications/mails/${id}/`),
};

export const analyticsService = {
  getSummary: () => api.get('/analytics/summary/'),
  getTimeline: () => api.get('/analytics/timeline/'),
};

export default api;
