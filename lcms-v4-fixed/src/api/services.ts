import api from './axios';

// ===== AUTH =====
export const authApi = {
  register:    (data: any) => api.post('/auth/register', data),
  login:       (data: any) => api.post('/auth/login', data),
  teacherLogin:(data: any) => api.post('/auth/teacher/login', data),
  logout:      ()          => api.post('/auth/logout'),
  refresh:     (token: string) => api.post('/auth/refresh', { refreshToken: token }),
};

// ===== USERS =====
export const usersApi = {
  getMe:       ()                      => api.get('/users/me'),
  updateMe:    (data: any)             => api.patch('/users/me', data),
  getMyGroups: ()                      => api.get('/users/me/groups'),
  getAll:      (page = 1, limit = 15)  => api.get(`/users?page=${page}&limit=${limit}`),
  getOne:      (id: string)            => api.get(`/users/${id}`),
  adminUpdate: (id: string, data: any) => api.patch(`/users/${id}`, data),
  remove:      (id: string)            => api.delete(`/users/${id}`),
  create:      (data: any)             => api.post('/auth/register', data),
};

// ===== TEACHERS =====
export const teachersApi = {
  getMe:   ()                      => api.get('/teachers/me'),
  updateMe:(data: any)             => api.patch('/teachers/me', data),
  getAll:  (page = 1, limit = 100) => api.get(`/teachers?page=${page}&limit=${limit}`),
  getOne:  (id: string)            => api.get(`/teachers/${id}`),
  create:  (data: any)             => api.post('/teachers', data),
  update:  (id: string, data: any) => api.patch(`/teachers/${id}`, data),
  remove:  (id: string)            => api.delete(`/teachers/${id}`),
};

// ===== COURSES =====
export const coursesApi = {
  getLanding:  () => api.get('/courses/public/landing'),
  getContact:  () => api.get('/courses/public/contact'),
  getAllPublic: (page = 1, limit = 100) => api.get(`/courses/public/list?page=${page}&limit=${limit}`),
  getAll:      (page = 1, limit = 100) => api.get(`/courses?page=${page}&limit=${limit}`),
  getOne:      (id: string)            => api.get(`/courses/${id}`),
  create:      (data: any)             => api.post('/courses', data),
  update:      (id: string, data: any) => api.patch(`/courses/${id}`, data),
  remove:      (id: string)            => api.delete(`/courses/${id}`),
};

// ===== GROUPS =====
export const groupsApi = {
  getAll:       (page = 1, limit = 100)          => api.get(`/groups?page=${page}&limit=${limit}`),
  getOne:       (id: string)                      => api.get(`/groups/${id}`),
  create:       (data: any)                       => api.post('/groups', data),
  update:       (id: string, data: any)           => api.patch(`/groups/${id}`, data),
  remove:       (id: string)                      => api.delete(`/groups/${id}`),
  addMember:    (groupId: string, data: any)      => api.post(`/groups/${groupId}/members`, data),
  removeMember: (groupId: string, userId: string) => api.delete(`/groups/${groupId}/members/${userId}`),
};

// ===== LESSONS =====
export const lessonsApi = {
  getMyLessons: ()                      => api.get('/lessons/my'),
  getByGroup:   (groupId: string)       => api.get(`/lessons/group/${groupId}`),
  getOne:       (id: string)            => api.get(`/lessons/${id}`),
  create:       (data: any)             => api.post('/lessons', data),
  update:       (id: string, data: any) => api.patch(`/lessons/${id}`, data),
  remove:       (id: string)            => api.delete(`/lessons/${id}`),
};

// ===== HOMEWORK =====
export const homeworkApi = {
  getByLesson:    (lessonId: string)       => api.get(`/homework/lesson/${lessonId}`),
  getMyHomeworks: ()                       => api.get('/homework/my'),      // talaba
  getTeacherAll:  ()                       => api.get('/homework/teacher/all'), // o'qituvchi
  submit:         (data: any)              => api.post('/homework', data),
  remove:         (id: string)             => api.delete(`/homework/${id}`),
};

// ===== ATTENDANCE =====
export const attendanceApi = {
  getMe:      (page = 1, limit = 20)                  => api.get(`/attendance/me?page=${page}&limit=${limit}`),
  getByGroup: (groupId: string, page = 1, limit = 20) => api.get(`/attendance/group/${groupId}?page=${page}&limit=${limit}`),
  create:     (data: any)                             => api.post('/attendance', data),
  bulkCreate: (data: any)                             => api.post('/attendance/bulk', data),
  update:     (id: string, data: any)                 => api.patch(`/attendance/${id}`, data),
  remove:     (id: string)                            => api.delete(`/attendance/${id}`),
};

// ===== PAYMENTS =====
export const paymentsApi = {
  getMe:    (page = 1, limit = 10)                   => api.get(`/payments/me?page=${page}&limit=${limit}`),
  getAll:   (page = 1, limit = 15, status?: string)  => api.get(`/payments?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`),
  getOne:   (id: string)                             => api.get(`/payments/${id}`),
  create:   (data: any)                              => api.post('/payments', data),
  update:   (id: string, data: any)                  => api.patch(`/payments/${id}`, data),
  markPaid: (id: string)                             => api.patch(`/payments/${id}/mark-paid`),
  remove:   (id: string)                             => api.delete(`/payments/${id}`),
};

// ===== APPLICATIONS =====
export const applicationsApi = {
  getAll:       (page = 1, limit = 15, status?: string) =>
    api.get(`/applications?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`),
  getMe:        (page = 1, limit = 20) => api.get(`/applications/me?page=${page}&limit=${limit}`),
  getOne:       (id: string)           => api.get(`/applications/${id}`),
  apply:        (data: any)            => api.post('/applications', data),
  // FIX: /applications/:id/status (backend shu endpointni kutadi)
  updateStatus: (id: string, data: any)=> api.patch(`/applications/${id}/status`, data),
  cancelMy:     (id: string)           => api.delete(`/applications/me/${id}`),
  remove:       (id: string)           => api.delete(`/applications/${id}`),
};

// ===== NOTIFICATIONS =====
export const notificationsApi = {
  getMe:         (page = 1, limit = 20) => api.get(`/notifications/me?page=${page}&limit=${limit}`),
  markRead:      (id: string)           => api.patch(`/notifications/me/${id}/read`),
  markAllRead:   ()                     => api.patch('/notifications/me/read-all'),
  remove:        (id: string)           => api.delete(`/notifications/me/${id}`),
  // Admin: bitta foydalanuvchiga
  create:        (data: any)            => api.post('/notifications', data),
  // Admin: barchaga
  broadcast:     (data: any)            => api.post('/notifications/broadcast', data),
  // O'qituvchi: guruhga (FIX — backend /notifications/group/:id endpoint)
  notifyGroup:   (groupId: string, data: any) => api.post(`/notifications/group/${groupId}`, data),
};

// ===== ADMIN =====
export const adminApi = {
  getDashboard:           ()                           => api.get('/admin/dashboard'),
  getIncomeAnalytics:     (from?: string, to?: string) => api.get(`/admin/analytics/income${from ? `?from=${from}&to=${to}` : ''}`),
  getAttendanceAnalytics: (groupId?: string)           => api.get(`/admin/analytics/attendance${groupId ? `?groupId=${groupId}` : ''}`),
  getActivity:            ()                           => api.get('/admin/activity'),
};

// ===== CONTACT =====
export const contactApi = {
  send: (data: any) => api.post('/contact', data),
};

// ── Universal parsers ─────────────────────────────────────────────
export function parseResp(res: any) {
  return res?.data?.data ?? res?.data ?? null;
}

export function parseList(res: any): any[] {
  const d = parseResp(res);
  if (!d) return [];
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data))          return d.data;
  if (Array.isArray(d?.teachers))      return d.teachers;
  if (Array.isArray(d?.users))         return d.users;
  if (Array.isArray(d?.courses))       return d.courses;
  if (Array.isArray(d?.groups))        return d.groups;
  if (Array.isArray(d?.payments))      return d.payments;
  if (Array.isArray(d?.applications))  return d.applications;
  if (Array.isArray(d?.notifications)) return d.notifications;
  if (Array.isArray(d?.attendance))    return d.attendance;
  if (Array.isArray(d?.lessons))       return d.lessons;
  if (Array.isArray(d?.homeworks))     return d.homeworks;
  return [];
}

export function parseMeta(res: any) {
  const d = parseResp(res);
  return {
    page:       d?.page       ?? 1,
    totalPages: d?.totalPages ?? 1,
    total:      d?.total      ?? 0,
  };
}
