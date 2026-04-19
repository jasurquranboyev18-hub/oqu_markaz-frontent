import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { attendanceApi, groupsApi, usersApi } from '../../api/services';
import { Button, Spinner, Table, Pagination, Badge, Modal, Input, Select } from '../../components/ui';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? d.attendances ?? d.groups ?? d.users ?? [];
}
function pm(res: any) {
  const d = res?.data?.data ?? res?.data ?? {};
  return { page: d.page ?? 1, totalPages: d.totalPages ?? 1 };
}

export default function AdminAttendancePage() {
  const [groups, setGroups]       = useState<any[]>([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [attendance, setAttendance] = useState<any[]>([]);
  const [meta, setMeta]           = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]     = useState(false);
  const [modal, setModal]         = useState(false);
  const [users, setUsers]         = useState<any[]>([]);
  const [saving, setSaving]       = useState(false);
  const [form, setForm] = useState({
    userId: '', groupId: '',
    date:   new Date().toISOString().slice(0, 10),
    status: 'PRESENT', note: '',
  });

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [gRes, uRes] = await Promise.all([groupsApi.getAll(1, 100), usersApi.getAll(1, 200)]);
        setGroups(pl(gRes));
        setUsers(pl(uRes));
      } catch {}
    };
    loadMeta();
  }, []);

  const loadAttendance = async (groupId: string, page = 1) => {
    if (!groupId) return;
    setLoading(true);
    try {
      const res = await attendanceApi.getByGroup(groupId, page, 20);
      setAttendance(pl(res));
      setMeta(pm(res));
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  const handleGroupChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedGroup(id);
    setForm(f => ({ ...f, groupId: id }));
    loadAttendance(id, 1);
  };

  const handleCreate = async () => {
    if (!form.userId || !form.groupId || !form.date) { toast.error("Barcha maydonlarni to'ldiring"); return; }
    setSaving(true);
    try {
      await attendanceApi.create({ ...form, date: new Date(form.date).toISOString() });
      toast.success('Davomat saqlandi');
      setModal(false);
      loadAttendance(selectedGroup, meta.page);
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  };

  const groupOpts  = [{ value: '', label: 'Guruh tanlang' }, ...groups.map(g => ({ value: g.id, label: g.name }))];
  const userOpts   = [{ value: '', label: 'Talaba tanlang *' }, ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }))];
  const statusOpts = [
    { value: 'PRESENT', label: 'Kelgan' }, { value: 'ABSENT',  label: 'Kelmagan' },
    { value: 'LATE',    label: 'Kechikkan' }, { value: 'EXCUSED', label: 'Uzrli' },
  ];
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Davomat</h1>
          <p className="text-gray-500 text-sm">Guruh davomatini boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => setModal(true)} disabled={!selectedGroup}>
          Davomat kiritish
        </Button>
      </div>

      <div className="card">
        <div className="mb-4 max-w-xs">
          <Select label="Guruhni tanlang" options={groupOpts} value={selectedGroup} onChange={handleGroupChange} />
        </div>
        {!selectedGroup && <p className="text-center py-12 text-gray-400">Davomat ko'rish uchun guruh tanlang</p>}
        {selectedGroup && loading && <Spinner />}
        {selectedGroup && !loading && (
          <>
            <Table headers={['Talaba', 'Sana', 'Holat', 'Izoh']}>
              {attendance.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{a.user?.firstName} {a.user?.lastName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{new Date(a.date).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-4 py-3"><Badge status={a.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{a.note || '—'}</td>
                </tr>
              ))}
            </Table>
            {attendance.length === 0 && <p className="text-center py-8 text-gray-400">Bu guruh uchun davomat yo'q</p>}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={p => loadAttendance(selectedGroup, p)} />
          </>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Davomat kiritish">
        <div className="space-y-3">
          <Select label="Talaba *" options={userOpts} value={form.userId} onChange={set('userId')} />
          <Input  label="Sana *"   type="date"        value={form.date}   onChange={set('date')} />
          <Select label="Holat *"  options={statusOpts} value={form.status} onChange={set('status')} />
          <Input  label="Izoh"     placeholder="Ixtiyoriy izoh" value={form.note} onChange={set('note')} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleCreate}>Saqlash</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
