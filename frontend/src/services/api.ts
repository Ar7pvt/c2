import axios from 'axios';
import { API_ORIGIN } from '../config';
import { DashboardSummary } from '../types';

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('c6_token');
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
  // Let axios set Content-Type with boundary; a bare multipart/form-data header breaks multer.
  const { data } = await api.post('/projects', formData);
  return data;
}

export async function fetchProject(projectId: string) {
  const { data } = await api.get(`/projects/${projectId}`);
  return data;
}

export async function updateProject(projectId: string, formData: FormData) {
  const { data } = await api.patch(`/projects/${projectId}`, formData);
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

export async function buyCredits(projectId: string, credits: number) {
  const { data } = await api.post('/market/buy', { projectId, credits });
  return data;
}

export async function reviewProject(projectId: string, status: 'approved' | 'rejected' | 'pending') {
  const { data } = await api.patch(`/projects/${projectId}/review`, { status });
  return data;
}

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function fetchAdminUsers() {
  const { data } = await api.get('/admin/users');
  return data;
}

export async function patchAdminUser(
  userId: string,
  body: { role?: 'company' | 'project-owner' | 'admin'; suspended?: boolean }
) {
  const { data } = await api.patch(`/admin/users/${userId}`, body);
  return data;
}

export async function fetchAdminProjects() {
  const { data } = await api.get('/admin/projects');
  return data;
}

export async function fetchAdminTransactions() {
  const { data } = await api.get('/admin/transactions');
  return data;
}

export async function fetchAdminFraud() {
  const { data } = await api.get('/admin/fraud');
  return data;
}

export async function fetchAdminSettings() {
  const { data } = await api.get('/admin/settings');
  return data;
}

export async function putAdminSettings(body: {
  marketplaceFeePercent?: number;
  listingRulesSummary?: string;
  auditLogRetentionDays?: number;
}) {
  const { data } = await api.put('/admin/settings', body);
  return data;
}

export async function postAdminAnnouncement(payload: { title: string; body: string; audience?: string }) {
  const { data } = await api.post('/admin/announcements', payload);
  return data;
}

export async function fetchAdminAnnouncements() {
  const { data } = await api.get('/admin/announcements');
  return data;
}

export default api;
