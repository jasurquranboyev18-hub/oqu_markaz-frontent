import React, { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import { paymentsApi, usersApi, groupsApi } from '../../api/services';
import { Button, Spinner, Table, Pagination, Modal, Input, Select, Badge } from '../../components/ui';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? d.payments ?? d.users ?? d.groups ?? [];
}
function pm(res: any) {
  const d = res?.data?.data ?? res?.data ?? {};
  return { page: d.page ?? 1, totalPages: d.totalPages ?? 1 };
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [meta, setMeta]         = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [saving, setSaving]     = useState(false);
  const [users, setUsers]       = useState<any[]>([]);
  const [groups, setGroups]     = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({ userId: '', groupId: '', amount: '', dueDate: '', description: '' });

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await paymentsApi.getAll(page, 15, statusFilter || undefined);
      setPayments(pl(res));
      setMeta(pm(res));
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const loadOpts = async () => {
      try {
        const [uRes, gRes] = await Promise.all([usersApi.getAll(1, 200), groupsApi.getAll(1, 100)]);
        setUsers(pl(uRes));
        setGroups(pl(gRes));
      } catch {}
    };
    loadOpts();
  }, []);

  useEffect(() => { load(1); }, [statusFilter]);

  const handleCreate = async () => {
    if (!form.userId || !form.groupId || !form.amount || !form.dueDate) {
      toast.error("Barcha majburiy maydonlarni to'ldiring"); return;
    }
    setSaving(true);
    try {
      await paymentsApi.create({
        userId: form.userId, groupId: form.groupId,
        amount: Number(form.amount),
        dueDate: new Date(form.dueDate).toISOString(),
        description: form.description || undefined,
      });
      toast.success('To\'lov yaratildi!');
      setModal(false);
      setForm({ userId: '', groupId: '', amount: '', dueDate: '', description: '' });
      load();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  };

  const handleMarkPaid = async (id: string) => {
    try { await paymentsApi.markPaid(id); toast.success("To'langan deb belgilandi"); load(meta.page); }
    catch { toast.error('Xato'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try { await paymentsApi.remove(id); toast.success("O'chirildi"); load(meta.page); }
    catch { toast.error('Xato'); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const userOpts  = [{ value: '', label: 'Talaba tanlang *' }, ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }))];
  const groupOpts = [{ value: '', label: 'Guruh tanlang *' }, ...groups.map(g => ({ value: g.id, label: g.name }))];
  const statusOpts = [
    { value: '', label: 'Barcha holatlar' },
    { value: 'PENDING',   label: 'Kutilmoqda' },
    { value: 'PAID',      label: "To'langan" },
    { value: 'OVERDUE',   label: "Muddati o'tgan" },
    { value: 'CANCELLED', label: 'Bekor qilingan' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">To'lovlar</h1>
          <p className="text-gray-500 text-sm">To'lovlarni boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => setModal(true)}>To'lov qo'shish</Button>
      </div>

      <div className="card">
        <div className="mb-4 w-56">
          <Select options={statusOpts} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} />
        </div>

        {loading ? <Spinner /> : (
          <>
            <Table headers={['Talaba', 'Guruh', 'Miqdor', 'Muddat', 'Holat', 'Amallar']}>
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{p.user?.firstName} {p.user?.lastName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.group?.name}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{Number(p.amount).toLocaleString()} so'm</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{new Date(p.dueDate).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-4 py-3"><Badge status={p.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {p.status !== 'PAID' && (
                        <button onClick={() => handleMarkPaid(p.id)} className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg" title="To'langan deb belgilash">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="O'chirish">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
            {payments.length === 0 && <p className="text-center py-8 text-gray-400">To'lov topilmadi</p>}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Yangi to'lov qo'shish">
        <div className="space-y-3">
          <Select label="Talaba *" options={userOpts} value={form.userId} onChange={set('userId')} />
          <Select label="Guruh *" options={groupOpts} value={form.groupId} onChange={set('groupId')} />
          <Input label="Miqdor (so'm) *" type="number" placeholder="500000" value={form.amount} onChange={set('amount')} />
          <Input label="To'lov muddati *" type="date" value={form.dueDate} onChange={set('dueDate')} />
          <Input label="Izoh" placeholder="Ixtiyoriy izoh..." value={form.description} onChange={set('description')} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleCreate}>Saqlash</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
