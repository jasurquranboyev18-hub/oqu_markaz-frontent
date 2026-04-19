import React, { useEffect, useState } from 'react';
import { Users, GraduationCap, BookOpen, Users2, CreditCard, ClipboardList, TrendingUp, Activity, AlertTriangle, CheckCircle } from 'lucide-react';
import { adminApi } from '../../api/services';
import { StatCard, Spinner, Badge } from '../../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

function parseStats(d: any) {
  if (!d) return null;
  return {
    totalStudents:        d.totalStudents        ?? d.students?.total          ?? 0,
    activeStudents:       d.activeStudents        ?? d.students?.active         ?? 0,
    pendingApproval:      d.pendingApproval       ?? d.students?.pendingApproval ?? 0,
    totalTeachers:        d.totalTeachers         ?? d.teachers?.total          ?? 0,
    totalCourses:         d.totalCourses          ?? d.courses?.total           ?? 0,
    activeCourses:        d.activeCourses         ?? d.courses?.active          ?? 0,
    totalGroups:          d.totalGroups           ?? d.groups?.total            ?? 0,
    totalLessons:         d.totalLessons          ?? d.lessons?.total           ?? 0,
    pendingApplications:  d.pendingApplications   ?? d.applications?.pending    ?? 0,
    totalRevenue:         d.totalRevenue          ?? d.payments?.totalIncome    ?? 0,
    overduePayments:      d.overduePayments       ?? d.payments?.overdueCount   ?? 0,
    pendingPayments:      d.pendingPayments       ?? d.payments?.pendingCount   ?? 0,
  };
}

function parseIncome(d: any): any[] {
  if (!d) return [];
  // Backend monthly yoki byMonth qaytarishi mumkin
  if (Array.isArray(d.monthly))  return d.monthly;
  if (Array.isArray(d.byMonth))  return d.byMonth;
  return [];
}

function parseActivity(d: any) {
  if (!d) return null;
  return {
    payments:     d.payments     ?? d.recentPayments     ?? [],
    applications: d.applications ?? d.recentApplications ?? [],
    users:        d.users        ?? d.recentUsers        ?? [],
    homeworks:    d.homeworks    ?? d.recentHomeworks    ?? [],
  };
}

export default function AdminDashboard() {
  const [stats,    setStats]    = useState<any>(null);
  const [income,   setIncome]   = useState<any[]>([]);
  const [activity, setActivity] = useState<any>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, incomeRes, actRes] = await Promise.all([
          adminApi.getDashboard(),
          adminApi.getIncomeAnalytics(),
          adminApi.getActivity(),
        ]);
        setStats(parseStats(dashRes.data?.data ?? dashRes.data));
        setIncome(parseIncome(incomeRes.data?.data ?? incomeRes.data));
        setActivity(parseActivity(actRes.data?.data ?? actRes.data));
      } catch {
        toast.error("Ma'lumotlarni yuklashda xato");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">O'quv markaz umumiy ko'rinishi</p>
      </div>

      {/* Asosiy statistika */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Talabalar"     value={stats?.totalStudents  ?? 0} icon={<Users         className="w-6 h-6" />} color="text-blue-500"   />
        <StatCard title="O'qituvchilar" value={stats?.totalTeachers  ?? 0} icon={<GraduationCap className="w-6 h-6" />} color="text-green-500"  />
        <StatCard title="Kurslar"       value={stats?.totalCourses   ?? 0} icon={<BookOpen       className="w-6 h-6" />} color="text-purple-500" />
        <StatCard title="Guruhlar"      value={stats?.totalGroups    ?? 0} icon={<Users2         className="w-6 h-6" />} color="text-orange-500" />
      </div>

      {/* Moliyaviy statistika */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard
          title="Umumiy daromad"
          value={`${Number(stats?.totalRevenue ?? 0).toLocaleString()} so'm`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="text-emerald-500"
        />
        <StatCard
          title="Kutilayotgan arizalar"
          value={stats?.pendingApplications ?? 0}
          icon={<ClipboardList className="w-6 h-6" />}
          color="text-yellow-500"
        />
        <StatCard
          title="Muddati o'tgan to'lovlar"
          value={stats?.overduePayments ?? 0}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="text-red-500"
        />
      </div>

      {/* Qo'shimcha statistika */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-xs text-gray-500 mb-1">Faol talabalar</p>
          <p className="text-2xl font-bold text-blue-600">{stats?.activeStudents ?? 0}</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-gray-500 mb-1">Tasdiqlash kutmoqda</p>
          <p className="text-2xl font-bold text-yellow-600">{stats?.pendingApproval ?? 0}</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-gray-500 mb-1">Faol kurslar</p>
          <p className="text-2xl font-bold text-purple-600">{stats?.activeCourses ?? 0}</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-gray-500 mb-1">Jami darslar</p>
          <p className="text-2xl font-bold text-indigo-600">{stats?.totalLessons ?? 0}</p>
        </div>
      </div>

      {/* Daromad grafigi */}
      {income.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-500" /> Oylik daromad
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={income}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
              <Tooltip formatter={(v: any) => [`${Number(v).toLocaleString()} so'm`, 'Daromad']} />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} name="Daromad" />
              <Bar dataKey="total"  fill="#6366f1" radius={[4, 4, 0, 0]} name="Daromad" hide />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* So'nggi faoliyat */}
      {activity && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* To'lovlar */}
          {activity.payments?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary-500" /> So'nggi to'lovlar
              </h3>
              <div className="space-y-3">
                {activity.payments.slice(0, 5).map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{p.user?.firstName} {p.user?.lastName}</p>
                      <p className="text-gray-400 text-xs">{p.group?.course?.name || p.group?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-xs">{Number(p.amount).toLocaleString()} so'm</p>
                      <Badge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Arizalar */}
          {activity.applications?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-yellow-500" /> So'nggi arizalar
              </h3>
              <div className="space-y-3">
                {activity.applications.slice(0, 5).map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{a.user?.firstName} {a.user?.lastName}</p>
                      <p className="text-gray-400 text-xs">{a.course?.name}</p>
                    </div>
                    <Badge status={a.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vazifalar */}
          {activity.homeworks?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-500" /> So'nggi vazifalar
              </h3>
              <div className="space-y-3">
                {activity.homeworks.slice(0, 5).map((h: any) => (
                  <div key={h.id} className="text-sm">
                    <p className="font-medium">{h.user?.firstName} {h.user?.lastName}</p>
                    <p className="text-gray-400 text-xs">{h.lesson?.title}</p>
                    {h.message && <p className="text-gray-600 text-xs mt-0.5 line-clamp-1">{h.message}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Yangi foydalanuvchilar */}
          {activity.users?.length > 0 && !activity.payments?.length && (
            <div className="card">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" /> Yangi talabalar
              </h3>
              <div className="space-y-3">
                {activity.users.slice(0, 5).map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{u.firstName} {u.lastName}</p>
                      <p className="text-gray-400 text-xs">{u.email}</p>
                    </div>
                    <Badge status={u.isApproved ? 'APPROVED' : 'PENDING'} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hech narsa yo'q holatda */}
      {!activity?.payments?.length && !activity?.applications?.length && !activity?.homeworks?.length && (
        <div className="card text-center py-10 text-gray-400">
          <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Hozircha faoliyat yo'q</p>
        </div>
      )}
    </div>
  );
}
