import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import { StudentLayout, TeacherLayout } from './layouts/UserLayouts';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin pages
import AdminDashboard from './pages/admin/DashboardPage';
import AdminUsersPage from './pages/admin/UsersPage';
import AdminTeachersPage from './pages/admin/TeachersPage';
import AdminCoursesPage from './pages/admin/CoursesPage';
import AdminGroupsPage from './pages/admin/GroupsPage';
import AdminPaymentsPage from './pages/admin/PaymentsPage';
import AdminApplicationsPage from './pages/admin/ApplicationsPage';
import AdminAttendancePage from './pages/admin/AttendancePage';
import AdminNotificationsPage from './pages/admin/NotificationsPage';

// Student pages
import StudentDashboard from './pages/student/DashboardPage';
import StudentCoursesPage from './pages/student/CoursesPage';
import {
  StudentPaymentsPage,
  StudentAttendancePage,
  StudentNotificationsPage,
  StudentProfilePage,
} from './pages/student/StudentPages';

// Teacher pages
import {
  TeacherDashboard,
  TeacherGroupsPage,
  TeacherNotificationsPage,
  TeacherProfilePage,
} from './pages/teacher/TeacherPages';

// Route guards
function RequireAuth({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, role: userRole } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && userRole !== role) {
    if (userRole === 'ADMIN') return <Navigate to="/admin" replace />;
    if (userRole === 'TEACHER') return <Navigate to="/teacher" replace />;
    return <Navigate to="/student" replace />;
  }
  return <>{children}</>;
}

function RootRedirect() {
  const { isAuthenticated, role } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'TEACHER') return <Navigate to="/teacher" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        {/* Public */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin */}
        <Route path="/admin" element={<RequireAuth role="ADMIN"><AdminLayout /></RequireAuth>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="teachers" element={<AdminTeachersPage />} />
          <Route path="courses" element={<AdminCoursesPage />} />
          <Route path="groups" element={<AdminGroupsPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="attendance" element={<AdminAttendancePage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
        </Route>

        {/* Student */}
        <Route path="/student" element={<RequireAuth><StudentLayout /></RequireAuth>}>
          <Route index element={<StudentDashboard />} />
          <Route path="courses" element={<StudentCoursesPage />} />
          <Route path="payments" element={<StudentPaymentsPage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />
          <Route path="notifications" element={<StudentNotificationsPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>

        {/* Teacher */}
        <Route path="/teacher" element={<RequireAuth role="TEACHER"><TeacherLayout /></RequireAuth>}>
          <Route index element={<TeacherDashboard />} />
          <Route path="groups" element={<TeacherGroupsPage />} />
          <Route path="notifications" element={<TeacherNotificationsPage />} />
          <Route path="profile" element={<TeacherProfilePage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
