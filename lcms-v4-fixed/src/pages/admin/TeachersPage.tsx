import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Search, Eye, EyeOff, Edit2, ToggleLeft, ToggleRight } from 'lucide-react';
import { teachersApi, parseMeta } from '../../api/services';
import { Button, Spinner, Table, Pagination, Modal, Input, Textarea } from '../../components/ui';
import toast from 'react-hot-toast';

const emptyForm = { firstName: '', lastName: '', email: '', password: '', phone: '', bio: '', salary: '' };

function parseTeacherList(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.teachers ?? d.data ?? [];
}
function parseTeacherMeta(res: any) {
  const d = res?.data?.data ?? res?.data ?? {};
  return {
    page: d.page ?? 1,
    totalPages: d.totalPages ?? 1,
  };
}

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [meta, setMeta]         = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [modal, setModal]       = useState(false);
  const [editT, setEditT]       = useState<any>(null);
  const [form, setForm]         = useState({ ...emptyForm });
  const [saving, setSaving]     = useState(false);
  const [showPass, setShowPass] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await teachersApi.getAll(page, 15);
      setTeachers(parseTeacherList(res));
      setMeta(parseTeacherMeta(res));
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato yuz berdi');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditT(null); setForm({ ...emptyForm }); setShowPass(false); setModal(true); };
  const openEdit   = (t: any) => {
    setEditT(t);
    setForm({
      firstName: t.firstName || '',
      lastName: t.lastName || '',
      email: t.email || '',
      password: '',
      phone: t.phone || '',
      bio: t.bio || '',
      salary: String(t.salary || 0),
    });
    setShowPass(false);
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('Ism va familiya majburiy'); return;
    }
    if (!form.email.trim()) {
      toast.error('Email majburiy'); return;
    }
    if (!editT && !form.password) {
      toast.error("Yangi o'qituvchi uchun parol majburiy"); return;
    }
    if (form.password && form.password.length < 6) {
      toast.error('Parol kamida 6 ta belgidan iborat bo\'lishi kerak'); return;
    }
    setSaving(true);
    try {
      const data: any = {
        firstName: form.firstName.trim(),
        lastName:  form.lastName.trim(),
        email:     form.email.trim(),
        salary:    form.salary ? Number(form.salary) : 0,
      };
      if (form.phone.trim()) data.phone = form.phone.trim();
      if (form.bio.trim())   data.bio   = form.bio.trim();
      if (form.password)     data.password = form.password;

      if (editT) {
        await teachersApi.update(editT.id, data);
        toast.success("O'qituvchi yangilandi");
      } else {
        await teachersApi.create(data);
        toast.success("O'qituvchi muvaffaqiyatli qo'shildi!");
      }
      setModal(false);
      load(meta.page);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato yuz berdi');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try {
      await teachersApi.remove(id);
      toast.success("O'qituvchi o'chirildi");
      load(meta.page);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const handleToggleActive = async (t: any) => {
    try {
      await teachersApi.update(t.id, { isActive: !t.isActive });
      toast.success(t.isActive ? "O'qituvchi nofaol qilindi" : "O'qituvchi faollashtirildi");
      load(meta.page);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const filtered = teachers.filter(t =>
    `${t.firstName} ${t.lastName} ${t.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">O'qituvchilar</h1>
          <p className="text-gray-500 text-sm">O'qituvchilarni boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>O'qituvchi qo'shish</Button>
      </div>

      <div className="card">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            placeholder="Ism, familiya yoki email bo'yicha qidirish..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {loading ? <Spinner /> : (
          <>
            <Table headers={['Ism Familiya', 'Email', 'Telefon', 'Maosh', 'Holat', 'Amallar']}>
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs">
                        {t.firstName?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{t.firstName} {t.lastName}</p>
                        {t.bio && <p className="text-xs text-gray-400 line-clamp-1">{t.bio}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{t.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{t.phone || '—'}</td>
                  <td className="px-4 py-3 text-sm font-medium">{Number(t.salary || 0).toLocaleString()} so'm</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(t)}
                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium transition-colors ${t.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                      title="Holat o'zgartirish"
                    >
                      {t.isActive ? <ToggleRight className="w-3 h-3" /> : <ToggleLeft className="w-3 h-3" />}
                      {t.isActive ? 'Faol' : 'Nofaol'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(t)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Tahrirlash">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(t.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="O'chirish">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
            {filtered.length === 0 && (
              <p className="text-center py-8 text-gray-400">
                {search ? 'Qidiruv bo\'yicha topilmadi' : "O'qituvchi topilmadi"}
              </p>
            )}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editT ? "O'qituvchini tahrirlash" : "Yangi o'qituvchi qo'shish"}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Ism *" placeholder="Ism" value={form.firstName} onChange={setF('firstName')} />
            <Input label="Familiya *" placeholder="Familiya" value={form.lastName} onChange={setF('lastName')} />
          </div>
          <Input label="Email *" type="email" placeholder="teacher@example.com" value={form.email} onChange={setF('email')} />

          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {editT ? 'Yangi parol (ixtiyoriy)' : 'Parol *'}
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder={editT ? "O'zgartirmasangiz bo'sh qoldiring" : "Kamida 6 ta belgi"}
                value={form.password}
                onChange={setF('password')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Input label="Telefon" placeholder="+998 90 000 00 00" value={form.phone} onChange={setF('phone')} />
          <Input label="Maosh (so'm)" type="number" placeholder="0" value={form.salary} onChange={setF('salary')} />
          <Textarea label="Bio" placeholder="O'qituvchi haqida..." value={form.bio} onChange={setF('bio')} rows={3} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleSave}>{editT ? 'Saqlash' : "Qo'shish"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
