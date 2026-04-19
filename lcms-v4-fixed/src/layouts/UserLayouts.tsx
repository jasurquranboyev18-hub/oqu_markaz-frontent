import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, CreditCard, ClipboardCheck,
  Bell, LogOut, Menu, X, GraduationCap, User
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/services';
import toast from 'react-hot-toast';

const studentNav = [
  { to: '/student', label: 'Asosiy', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'Kurslar', icon: BookOpen },
  { to: '/student/payments', label: "To'lovlarim", icon: CreditCard },
  { to: '/student/attendance', label: 'Davomatim', icon: ClipboardCheck },
  { to: '/student/notifications', label: 'Bildirishnomalar', icon: Bell },
  { to: '/student/profile', label: 'Profil', icon: User },
];

export function StudentLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout(); navigate('/login'); toast.success('Tizimdan chiqildi');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">LCMS</span>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {studentNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-primary-500 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="w-5 h-5 flex-shrink-0" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {(user as any)?.firstName?.[0]?.toUpperCase() || 'T'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{(user as any)?.firstName} {(user as any)?.lastName}</p>
              <p className="text-white/40 text-xs">Talaba</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-white/60 hover:text-white text-sm w-full px-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <LogOut className="w-4 h-4" /> Chiqish
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 gap-4">
          <button onClick={() => setOpen(true)} className="lg:hidden text-gray-500"><Menu className="w-6 h-6" /></button>
          <span className="font-semibold text-gray-700">Talaba Kabineti</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}

const teacherNav = [
  { to: '/teacher', label: 'Asosiy', icon: LayoutDashboard, end: true },
  { to: '/teacher/groups', label: 'Guruhlarim', icon: BookOpen },
  { to: '/teacher/notifications', label: 'Bildirishnomalar', icon: Bell },
  { to: '/teacher/profile', label: 'Profil', icon: User },
];

export function TeacherLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout(); navigate('/login'); toast.success('Tizimdan chiqildi');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">LCMS</span>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {teacherNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-indigo-500 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="w-5 h-5 flex-shrink-0" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {(user as any)?.firstName?.[0]?.toUpperCase() || 'O'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{(user as any)?.firstName} {(user as any)?.lastName}</p>
              <p className="text-white/40 text-xs">O'qituvchi</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-white/60 hover:text-white text-sm w-full px-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <LogOut className="w-4 h-4" /> Chiqish
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 gap-4">
          <button onClick={() => setOpen(true)} className="lg:hidden text-gray-500"><Menu className="w-6 h-6" /></button>
          <span className="font-semibold text-gray-700">O'qituvchi Kabineti</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
