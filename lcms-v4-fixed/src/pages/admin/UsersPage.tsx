import React, { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Trash2, Plus, Eye, EyeOff } from 'lucide-react';
import { usersApi, parseList, parseMeta } from '../../api/services';
import { Button, Spinner, Badge, Table, Pagination, Modal, Input, Select } from '../../components/ui';
import toast from 'react-hot-toast';

const emptyForm = {
  firstName: '', lastName: '', email: '', password: '',
  phone: '', role: 'USER',
};

export default function AdminUsersPage() {
  const [users, setUsers]       = useState<any[]>([]);
  const [meta, setMeta]         = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  // Edit modal
  const [editUser, setEditUser] = useState<any>(null);
  const [editLoading, setEditLoading] = useState(false);
  // Create modal
  const [createModal, setCreateModal] = useState(false);
  const [createForm, setCreateForm]   = useState({ ...emptyForm });
  const [showPass, setShowPass]       = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await usersApi.getAll(page, 15);
      setUsers(parseList(res));
      setMeta(parseMeta(res));
    } catch { toast.error('Xato yuz berdi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  /* ---------- Tasdiqlash ---------- */
  const handleApprove = async (id: string, isApproved: boolean) => {
    try {
      await usersApi.adminUpdate(id, { isApproved: !isApproved });
      toast.success(!isApproved ? 'Tasdiqlandi' : 'Tasdiq bekor qilindi');
      load(meta.page);
    } catch { toast.error('Xato'); }
  };

  /* ---------- O'chirish ---------- */
  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try { await usersApi.remove(id); toast.success("O'chirildi"); load(meta.page); }
    catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
  };

  /* ---------- Tahrirlash ---------- */
  const handleEdit = async () => {
    if (!editUser) return;
    setEditLoading(true);
    try {
      await usersApi.adminUpdate(editUser.id, {
        firstName: editUser.firstName,
        lastName:  editUser.lastName,
        phone:     editUser.phone,
        isActive:  editUser.isActive,
        isApproved:editUser.isApproved,
      });
      toast.success('Yangilandi');
      setEditUser(null);
      load(meta.page);
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
    finally { setEditLoading(false); }
  };

  /* ---------- Yangi talaba qo'shish ---------- */
  const handleCreate = async () => {
    const { firstName, lastName, email, password } = createForm;
    if (!firstName || !lastName || !email || !password) {
      toast.error("Ism, familiya, email va parol majburiy"); return;
    }
    setCreateLoading(true);
    try {
      await usersApi.create({
        firstName, lastName, email, password,
        phone: createForm.phone || undefined,
        role: createForm.role,
      });
      toast.success('Talaba qo\'shildi!');
      setCreateModal(false);
      setCreateForm({ ...emptyForm });
      load(1);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato yuz berdi');
    } finally { setCreateLoading(false); }
  };

  const setC = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setCreateForm(f => ({ ...f, [k]: e.target.value }));

  const filtered = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const roleOptions = [
    { value: 'USER',  label: 'Talaba' },
    { value: 'ADMIN', label: 'Admin'  },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Talabalar</h1>
          <p className="text-gray-500 text-sm">Barcha foydalanuvchilarni boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setCreateForm({ ...emptyForm }); setCreateModal(true); }}>
          Talaba qo'shish
        </Button>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              placeholder="Ism, familiya yoki email bo'yicha qidirish..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {loading ? <Spinner /> : (
          <>
            <Table headers={['Ism Familiya', 'Email', 'Telefon', 'Rol', 'Holat', 'Amallar']}>
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xs">
                        {u.firstName?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-sm">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{u.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {u.role === 'ADMIN' ? 'Admin' : 'Talaba'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      <Badge status={u.isApproved ? 'APPROVED' : 'PENDING'} />
                      {!u.isActive && <Badge status="REJECTED" />}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleApprove(u.id, u.isApproved)}
                        className={`p-1.5 rounded-lg transition-colors ${u.isApproved ? 'text-yellow-500 hover:bg-yellow-50' : 'text-green-500 hover:bg-green-50'}`}
                        title={u.isApproved ? 'Tasdiqni bekor qilish' : 'Tasdiqlash'}
                      >
                        {u.isApproved ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setEditUser({ ...u })}
                        className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Tahrirlash"
                      >✏️</button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
            {filtered.length === 0 && (
              <p className="text-center py-8 text-gray-400">Talaba topilmadi</p>
            )}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>

      {/* ===== Yangi talaba qo'shish modal ===== */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Yangi talaba qo'shish">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Ism *" placeholder="Ali" value={createForm.firstName} onChange={setC('firstName')} />
            <Input label="Familiya *" placeholder="Valiyev" value={createForm.lastName} onChange={setC('lastName')} />
          </div>
          <Input label="Email *" type="email" placeholder="ali@example.com" value={createForm.email} onChange={setC('email')} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Parol *</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Kamida 6 ta belgi"
                value={createForm.password}
                onChange={setC('password')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <Input label="Telefon" placeholder="+998 90 000 00 00" value={createForm.phone} onChange={setC('phone')} />
          <Select label="Rol" options={roleOptions} value={createForm.role}
            onChange={e => setCreateForm(f => ({ ...f, role: e.target.value }))} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setCreateModal(false)}>Bekor</Button>
            <Button loading={createLoading} onClick={handleCreate} icon={<Plus className="w-4 h-4" />}>
              Qo'shish
            </Button>
          </div>
        </div>
      </Modal>

      {/* ===== Tahrirlash modal ===== */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Foydalanuvchini tahrirlash">
        {editUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Ism" value={editUser.firstName}
                onChange={e => setEditUser((u: any) => ({ ...u, firstName: e.target.value }))} />
              <Input label="Familiya" value={editUser.lastName}
                onChange={e => setEditUser((u: any) => ({ ...u, lastName: e.target.value }))} />
            </div>
            <Input label="Telefon" value={editUser.phone || ''}
              onChange={e => setEditUser((u: any) => ({ ...u, phone: e.target.value }))} />
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editUser.isActive}
                  onChange={e => setEditUser((u: any) => ({ ...u, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded text-primary-600" />
                <span className="text-sm font-medium">Faol</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editUser.isApproved}
                  onChange={e => setEditUser((u: any) => ({ ...u, isApproved: e.target.checked }))}
                  className="w-4 h-4 rounded text-primary-600" />
                <span className="text-sm font-medium">Tasdiqlangan</span>
              </label>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="secondary" onClick={() => setEditUser(null)}>Bekor</Button>
              <Button loading={editLoading} onClick={handleEdit}>Saqlash</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
