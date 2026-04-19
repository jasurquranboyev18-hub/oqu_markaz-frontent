import React, { useEffect, useState } from 'react';
import { CreditCard, AlertCircle, Bell, ClipboardCheck, User, Phone, Mail, Save } from 'lucide-react';
import { paymentsApi, attendanceApi, notificationsApi, usersApi } from '../../api/services';
import { Spinner, Badge, Pagination, Input, Button } from '../../components/ui';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? d.payments ?? d.attendance ?? d.notifications ?? [];
}
function pm(res: any) {
  const d = res?.data?.data ?? res?.data ?? {};
  return { page: d.page ?? 1, totalPages: d.totalPages ?? 1 };
}

// ===== To'lovlar =====
export function StudentPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [meta, setMeta]         = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]   = useState(true);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await paymentsApi.getMe(page, 10);
      setPayments(pl(res));
      setMeta(pm(res));
    } catch { toast.error('To\'lovlarni yuklashda xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const total   = payments.reduce((s, p) => s + Number(p.amount), 0);
  const paid    = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + Number(p.amount), 0);
  const pending = payments.filter(p => p.status === 'PENDING' || p.status === 'OVERDUE').reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">To'lovlarim</h1>
        <p className="text-gray-500 text-sm">To'lov tarixi va holati</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {([['Jami', total, 'text-gray-900'], ["To'langan", paid, 'text-green-600'], ['Kutilayotgan', pending, 'text-red-500']] as const).map(([label, val, cls]) => (
          <div key={label} className="card text-center">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`text-xl font-bold ${cls}`}>{Number(val).toLocaleString()} so'm</p>
          </div>
        ))}
      </div>
      <div className="card">
        {loading ? <Spinner /> : (
          <>
            {payments.length === 0 ? (
              <p className="text-center py-8 text-gray-400">To'lov topilmadi</p>
            ) : (
              <div className="space-y-3">
                {payments.map(p => (
                  <div key={p.id} className={`flex items-center justify-between rounded-xl px-4 py-3 border ${
                    p.status === 'OVERDUE' ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${
                        p.status === 'PAID'    ? 'bg-green-100 text-green-600'  :
                        p.status === 'OVERDUE' ? 'bg-red-100 text-red-600'     :
                        'bg-yellow-100 text-yellow-600'
                      }`}>
                        {p.status === 'OVERDUE' ? <AlertCircle className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{p.group?.name || "To'lov"}</p>
                        <p className="text-xs text-gray-400">
                          {p.description || (p.dueDate ? `Muddat: ${new Date(p.dueDate).toLocaleDateString('uz-UZ')}` : '')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base">{Number(p.amount).toLocaleString()} so'm</p>
                      <Badge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>
    </div>
  );
}

// ===== Davomat =====
export function StudentAttendancePage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [meta, setMeta]             = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]       = useState(true);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await attendanceApi.getMe(page, 20);
      setAttendance(pl(res));
      setMeta(pm(res));
    } catch { toast.error('Davomatni yuklashda xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statusLabel: Record<string, string> = {
    PRESENT: '✅ Kelgan',
    ABSENT:  '❌ Kelmagan',
    LATE:    '⏰ Kechikkan',
    EXCUSED: '📝 Uzrli',
  };
  const present = attendance.filter(a => a.status === 'PRESENT').length;
  const total   = attendance.length;
  const rate    = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Davomatim</h1>
        <p className="text-gray-500 text-sm">Dars qatnashish tarixi</p>
      </div>
      {total > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-xs text-gray-500 mb-1">Jami darslar</p>
            <p className="text-2xl font-bold text-gray-900">{total}</p>
          </div>
          <div className="card text-center">
            <p className="text-xs text-gray-500 mb-1">Kelgan</p>
            <p className="text-2xl font-bold text-green-600">{present}</p>
          </div>
          <div className="card text-center">
            <p className="text-xs text-gray-500 mb-1">Faollik</p>
            <p className="text-2xl font-bold text-indigo-600">{rate}%</p>
          </div>
        </div>
      )}
      <div className="card">
        {loading ? <Spinner /> : (
          <>
            {attendance.length === 0 ? (
              <p className="text-center py-8 text-gray-400">Davomat yozuvlari topilmadi</p>
            ) : (
              <div className="space-y-2">
                {attendance.map(a => (
                  <div key={a.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                    <div>
                      <p className="font-medium text-sm">{a.group?.name || a.lesson?.title || 'Dars'}</p>
                      <p className="text-xs text-gray-400">
                        {a.date ? new Date(a.date).toLocaleDateString('uz-UZ') : ''}
                        {a.note ? ` · ${a.note}` : ''}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      a.status === 'PRESENT' ? 'bg-green-100 text-green-700'  :
                      a.status === 'ABSENT'  ? 'bg-red-100 text-red-700'     :
                      a.status === 'LATE'    ? 'bg-yellow-100 text-yellow-700':
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {statusLabel[a.status] || a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>
    </div>
  );
}

// ===== Bildirishnomalar =====
export function StudentNotificationsPage() {
  const [notifs, setNotifs]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.getMe(1, 50);
      const d   = res?.data?.data ?? res?.data;
      if (Array.isArray(d?.notifications)) setNotifs(d.notifications);
      else if (Array.isArray(d)) setNotifs(d);
      else setNotifs([]);
    } catch { toast.error('Xato yuz berdi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRead    = async (id: string) => { try { await notificationsApi.markRead(id); load(); } catch {} };
  const handleReadAll = async () => {
    try { await notificationsApi.markAllRead(); toast.success("Barchasi o'qildi"); load(); } catch {}
  };
  const handleDelete = async (id: string) => {
    try { await notificationsApi.remove(id); load(); } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Bildirishnomalar</h1>
        {notifs.some(n => !n.isRead) && (
          <button onClick={handleReadAll} className="text-sm text-primary-600 hover:underline">
            Barchasini o'qildi
          </button>
        )}
      </div>
      {loading ? <Spinner /> : (
        <div className="space-y-2">
          {notifs.map(n => (
            <div
              key={n.id}
              className={`card p-4 ${!n.isRead ? 'border-l-4 border-indigo-500' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  n.type === 'SUCCESS' ? 'bg-green-100 text-green-600'  :
                  n.type === 'WARNING' ? 'bg-yellow-100 text-yellow-600':
                  n.type === 'ERROR'   ? 'bg-red-100 text-red-600'     :
                  'bg-blue-100 text-blue-600'}`}>
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className={`text-sm font-medium ${!n.isRead ? 'text-gray-900' : 'text-gray-600'}`}>{n.title}</p>
                    <Badge status={n.type} />
                  </div>
                  <p className="text-sm text-gray-500">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString('uz-UZ')}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!n.isRead && (
                    <button onClick={() => handleRead(n.id)}
                      className="text-xs text-indigo-600 hover:underline px-2 py-1">
                      O'qildi
                    </button>
                  )}
                  <button onClick={() => handleDelete(n.id)}
                    className="text-xs text-red-400 hover:text-red-600 px-1">✕</button>
                </div>
              </div>
            </div>
          ))}
          {notifs.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Bildirishnoma yo'q</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ===== Profil (FIX: to'liq ishlaydi) =====
export function StudentProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    firstName: (user as any)?.firstName || '',
    lastName:  (user as any)?.lastName  || '',
    phone:     (user as any)?.phone     || '',
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Eng so'nggi ma'lumotlarni yuklab olish
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await usersApi.getMe();
        const d   = res?.data?.data ?? res?.data;
        if (d && d.id) {
          updateUser(d);
          setForm({
            firstName: d.firstName || '',
            lastName:  d.lastName  || '',
            phone:     d.phone     || '',
          });
        }
      } catch {} finally { setLoading(false); }
    };
    fetchMe();
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('Ism va familiya majburiy'); return;
    }
    setSaving(true);
    try {
      const res = await usersApi.updateMe({
        firstName: form.firstName.trim(),
        lastName:  form.lastName.trim(),
        phone:     form.phone.trim() || undefined,
      });
      const d = res?.data?.data ?? res?.data;
      if (d && d.id) updateUser(d);
      toast.success('Profil muvaffaqiyatli yangilandi!');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Profilni yangilashda xato');
    } finally { setSaving(false); }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Profilim</h1>
      <div className="card max-w-lg">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600 font-bold text-2xl">
            {form.firstName?.[0]?.toUpperCase() || (user as any)?.firstName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="font-semibold text-lg">{form.firstName} {form.lastName}</h2>
            <p className="text-gray-500 text-sm flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              {(user as any)?.email}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Talaba</span>
              <Badge status={(user as any)?.isApproved ? 'APPROVED' : 'PENDING'} />
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Ism *"
              placeholder="Ismingiz"
              value={form.firstName}
              onChange={set('firstName')}
            />
            <Input
              label="Familiya *"
              placeholder="Familiyangiz"
              value={form.lastName}
              onChange={set('lastName')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Phone className="w-3.5 h-3.5 inline mr-1" />Telefon
            </label>
            <input
              type="tel"
              placeholder="+998 90 000 00 00"
              value={form.phone}
              onChange={set('phone')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          {/* Email (faqat ko'rish) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Mail className="w-3.5 h-3.5 inline mr-1" />Email
            </label>
            <input
              type="email"
              value={(user as any)?.email || ''}
              disabled
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">Email o'zgartirilmaydi</p>
          </div>
          <Button
            loading={saving}
            onClick={handleSave}
            className="w-full justify-center py-2.5"
            icon={<Save className="w-4 h-4" />}
          >
            Saqlash
          </Button>
        </div>
      </div>
    </div>
  );
}
