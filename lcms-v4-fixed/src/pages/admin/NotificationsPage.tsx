import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Bell, Send, Users } from 'lucide-react';
import { notificationsApi, usersApi } from '../../api/services';
import { Button, Spinner, Modal, Input, Select, Badge } from '../../components/ui';
import toast from 'react-hot-toast';

function parseUsers(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.users ?? d.data ?? [];
}

const typeOpts = [
  { value: 'INFO',    label: "ℹ️ Ma'lumot"        },
  { value: 'SUCCESS', label: '✅ Muvaffaqiyat'     },
  { value: 'WARNING', label: '⚠️ Ogohlantirish'   },
  { value: 'ERROR',   label: '❌ Xato / Muhim'    },
];

const emptyForm = { userId: '', title: '', message: '', type: 'INFO' };
const emptyBroadcast = { title: '', message: '', type: 'INFO' };

export default function AdminNotificationsPage() {
  const [users,        setUsers]        = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [tab,          setTab]          = useState<'single' | 'broadcast'>('single');
  // Modal holatlari
  const [modal,        setModal]        = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [form,         setForm]         = useState({ ...emptyForm });
  const [broadcast,    setBroadcast]    = useState({ ...emptyBroadcast });
  const [bSaving,      setBSaving]      = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const uRes = await usersApi.getAll(1, 200);
        setUsers(parseUsers(uRes));
      } catch { toast.error('Xato'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Bitta foydalanuvchiga xabar yuborish
  const handleSend = async () => {
    if (!form.userId || !form.title.trim() || !form.message.trim()) {
      toast.error("Foydalanuvchi, sarlavha va xabar matnini to'ldiring"); return;
    }
    setSaving(true);
    try {
      await notificationsApi.create({
        userId:  form.userId,
        title:   form.title.trim(),
        message: form.message.trim(),
        type:    form.type,
      });
      toast.success('Xabar muvaffaqiyatli yuborildi!');
      setModal(false);
      setForm({ ...emptyForm });
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xabar yuborishda xato');
    } finally { setSaving(false); }
  };

  // Barchaga broadcast
  const handleBroadcast = async () => {
    if (!broadcast.title.trim() || !broadcast.message.trim()) {
      toast.error("Sarlavha va xabar matnini to'ldiring"); return;
    }
    if (!confirm(`Barcha foydalanuvchilarga xabar yuborilsinmi?\n\n"${broadcast.title}"`)) return;
    setBSaving(true);
    try {
      const res = await notificationsApi.broadcast({
        title:   broadcast.title.trim(),
        message: broadcast.message.trim(),
        type:    broadcast.type,
      });
      const d = res?.data?.data ?? res?.data;
      toast.success(d?.message || 'Xabar barchaga yuborildi!');
      setBroadcast({ ...emptyBroadcast });
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Broadcast yuborishda xato');
    } finally { setBSaving(false); }
  };

  const set  = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));
  const setB = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setBroadcast(f => ({ ...f, [k]: e.target.value }));

  const userOpts = [
    { value: '', label: 'Foydalanuvchi tanlang *' },
    ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName} (${u.email})` })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bildirishnomalar</h1>
          <p className="text-gray-500 text-sm">Foydalanuvchilarga xabar yuborish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setForm({ ...emptyForm }); setModal(true); }}>
          Xabar yuborish
        </Button>
      </div>

      {/* Broadcast Panel */}
      <div className="card border-2 border-indigo-100">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Barchaga xabar</h2>
            <p className="text-xs text-gray-500">Barcha faol foydalanuvchilarga yuboriladi</p>
          </div>
        </div>
        <div className="space-y-3">
          <Select
            label="Tur"
            options={typeOpts}
            value={broadcast.type}
            onChange={setB('type')}
          />
          <Input
            label="Sarlavha *"
            placeholder="Masalan: Dars jadvali o'zgardi"
            value={broadcast.title}
            onChange={setB('title')}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Xabar matni *</label>
            <textarea
              value={broadcast.message}
              onChange={setB('message')}
              rows={3}
              placeholder="Barcha talabalar va foydalanuvchilarga yuboriladi..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
          <div className="flex justify-end">
            <Button
              loading={bSaving}
              onClick={handleBroadcast}
              icon={<Send className="w-4 h-4" />}
              variant="primary"
            >
              Barchaga yuborish ({users.length} ta)
            </Button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && <Spinner />}

      {/* Individual xabar yuborish modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Bitta foydalanuvchiga xabar">
        <div className="space-y-3">
          <Select
            label="Foydalanuvchi *"
            options={userOpts}
            value={form.userId}
            onChange={e => setForm(f => ({ ...f, userId: e.target.value }))}
          />
          <Select
            label="Tur"
            options={typeOpts}
            value={form.type}
            onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
          />
          <Input
            label="Sarlavha *"
            placeholder="Xabar sarlavhasi..."
            value={form.title}
            onChange={set('title')}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Xabar matni *</label>
            <textarea
              value={form.message}
              onChange={set('message')}
              rows={4}
              placeholder="Xabar matni..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleSend} icon={<Send className="w-4 h-4" />}>
              Yuborish
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
