import axios from 'axios';
import { DashboardSummary } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:5001/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carbonx_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function fetchDashboardSummary(role?: string) {
  const { data } = await api.get<DashboardSummary>('/dashboard/summary', { params: { role } });
  return data;
}

export async function downloadEsgReport(role?: string) {
  const response = await api.get('/esg/export', {
    params: { role },
    responseType: 'blob'
  });
  return response.data as Blob;
}

export async function loginOrRegister(payload: {
  name?: string;
  email: string;
  password: string;
  role?: 'company' | 'project-owner' | 'admin';
  companyName?: string;
  mode: 'login' | 'register';
}) {
  const endpoint = payload.mode === 'register' ? '/auth/register' : '/auth/login';
  const { data } = await api.post(endpoint, payload);
  return data;
}

export async function createProject(formData: FormData) {
  const { data } = await api.post('/projects', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
}

export async function fetchProject(projectId: string) {
  const { data } = await api.get(`/projects/${projectId}`);
  return data;
}

export async function updateProject(projectId: string, formData: FormData) {
  const { data } = await api.patch(`/projects/${projectId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
}

export async function deleteProject(projectId: string) {
  const { data } = await api.delete(`/projects/${projectId}`);
  return data;
}

export async function fetchProjects(params?: { category?: string; status?: string }) {
  const { data } = await api.get('/projects', { params });
  return data as Array<any>;
}

export default api;
