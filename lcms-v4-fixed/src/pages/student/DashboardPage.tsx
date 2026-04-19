import React, { useEffect, useState } from 'react';
import { BookOpen, CreditCard, ClipboardCheck, Bell, Users } from 'lucide-react';
import { usersApi, paymentsApi, notificationsApi, applicationsApi } from '../../api/services';
import { StatCard, Spinner, Badge } from '../../components/ui';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? [];
}

export default function StudentDashboard() {
  const { user }                = useAuthStore();
  const [groups, setGroups]     = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [notifs, setNotifs]     = useState<any[]>([]);
  const [apps, setApps]         = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [gRes, pRes, nRes, aRes] = await Promise.all([
          usersApi.getMyGroups(), paymentsApi.getMe(1, 5),
          notificationsApi.getMe(), applicationsApi.getMe(),
        ]);
        setGroups(pl(gRes));
        setPayments(pl(pRes));
        // Backend notifications: { notifications: [], unread: N, total, ... }
        const nd = nRes?.data?.data ?? nRes?.data ?? {};
        const notifArr = Array.isArray(nd) ? nd : (nd.notifications ?? nd.data ?? []);
        setNotifs(notifArr.slice(0, 5));
        // Backend applications: { data: [], ... } yoki to'g'ridan array
        const ad = aRes?.data?.data ?? aRes?.data ?? {};
        const appsArr = Array.isArray(ad) ? ad : (ad.data ?? ad.applications ?? []);
        setApps(appsArr);
      } catch { toast.error("Xato yuz berdi"); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <Spinner size="lg" />;

  const unreadCount    = notifs.filter((n: any) => !n.isRead).length;
  const pendingPayments = payments.filter((p: any) => p.status === 'PENDING' || p.status === 'OVERDUE').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Xush kelibsiz, {(user as any)?.firstName}! 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Shaxsiy kabinetingiz</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Guruhlarim"  value={groups.length}  icon={<Users className="w-6 h-6" />}         color="text-blue-500" />
        <StatCard title="Arizalarim"  value={apps.length}    icon={<BookOpen className="w-6 h-6" />}      color="text-purple-500" />
        <StatCard title="To'lovlar"   value={pendingPayments} icon={<CreditCard className="w-6 h-6" />}  color="text-red-500" />
        <StatCard title="Xabarlar"    value={unreadCount}    icon={<Bell className="w-6 h-6" />}          color="text-yellow-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Users className="w-4 h-4 text-blue-500" /> Guruhlarim</h2>
          {groups.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">Hali guruhga qo'shilmadingiz</p>
          ) : (
            <div className="space-y-2">
              {groups.map((g: any) => (
                <div key={g.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    <p className="font-medium text-sm">{g.name}</p>
                    <p className="text-xs text-gray-400">{g.course?.name}</p>
                  </div>
                  <Badge status={g.isActive ? 'APPROVED' : 'REJECTED'} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Bell className="w-4 h-4 text-yellow-500" /> So'nggi xabarlar</h2>
          {notifs.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">Xabar yo'q</p>
          ) : (
            <div className="space-y-2">
              {notifs.map((n: any) => (
                <div key={n.id} className={`rounded-lg px-3 py-2 ${n.isRead ? 'bg-gray-50' : 'bg-primary-50 border-l-4 border-primary-500'}`}>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{n.title}</p>
                    <Badge status={n.type} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {apps.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-green-500" /> Arizalarim</h2>
            <div className="space-y-2">
              {apps.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    <p className="font-medium text-sm">{a.course?.name}</p>
                    <p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString('uz-UZ')}</p>
                  </div>
                  <Badge status={a.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {payments.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><CreditCard className="w-4 h-4 text-red-500" /> So'nggi to'lovlar</h2>
            <div className="space-y-2">
              {payments.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    <p className="font-medium text-sm">{p.group?.name}</p>
                    <p className="text-xs text-gray-400">{new Date(p.dueDate).toLocaleDateString('uz-UZ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{Number(p.amount).toLocaleString()} so'm</p>
                    <Badge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
