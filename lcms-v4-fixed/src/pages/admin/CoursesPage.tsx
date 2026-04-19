import React, { useEffect, useState } from 'react';
import { Plus, Trash2, BookOpen, Edit2 } from 'lucide-react';
import { coursesApi, teachersApi } from '../../api/services';
import { Button, Spinner, Modal, Input, Textarea, Select, Badge } from '../../components/ui';
import toast from 'react-hot-toast';

const emptyForm = { name: '', description: '', price: '', duration: '', teacherId: '', isActive: true };

function parseTeachers(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.teachers ?? d.data ?? [];
}
function parseCourses(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.courses ?? d.data ?? [];
}

export default function AdminCoursesPage() {
  const [courses, setCourses]   = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editC, setEditC]       = useState<any>(null);
  const [form, setForm]         = useState({ ...emptyForm });
  const [saving, setSaving]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, tRes] = await Promise.all([
        coursesApi.getAll(1, 100),
        teachersApi.getAll(1, 100),
      ]);
      setCourses(parseCourses(cRes));
      setTeachers(parseTeachers(tRes));
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato yuz berdi');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditC(null); setForm({ ...emptyForm }); setModal(true); };
  const openEdit   = (c: any) => {
    setEditC(c);
    setForm({
      name: c.name,
      description: c.description || '',
      price: String(c.price),
      duration: String(c.duration),
      teacherId: c.teacherId || c.teacher?.id || '',
      isActive: c.isActive ?? true,
    });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Kurs nomi majburiy'); return; }
    if (!form.price || Number(form.price) <= 0) { toast.error('Narx to\'g\'ri kiriting'); return; }
    if (!form.duration || Number(form.duration) <= 0) { toast.error('Davomiylik to\'g\'ri kiriting'); return; }
    setSaving(true);
    try {
      const data: any = {
        name: form.name.trim(),
        price: Number(form.price),
        duration: Number(form.duration),
        isActive: form.isActive,
      };
      if (form.description.trim()) data.description = form.description.trim();
      if (form.teacherId) data.teacherId = form.teacherId;

      if (editC) {
        await coursesApi.update(editC.id, data);
        toast.success('Kurs yangilandi');
      } else {
        await coursesApi.create(data);
        toast.success("Kurs muvaffaqiyatli qo'shildi!");
      }
      setModal(false);
      load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato yuz berdi');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try {
      await coursesApi.remove(id);
      toast.success("Kurs o'chirildi");
      load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const teacherOptions = [
    { value: '', label: "O'qituvchi tanlang (ixtiyoriy)" },
    ...teachers.map(t => ({ value: t.id, label: `${t.firstName} ${t.lastName}` })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kurslar</h1>
          <p className="text-gray-500 text-sm">Kurslarni boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Kurs qo'shish</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(c => (
            <div key={c.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary-600" />
                </div>
                <Badge status={c.isActive ? 'APPROVED' : 'REJECTED'} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{c.name}</h3>
              {c.description && <p className="text-gray-500 text-sm line-clamp-2 mb-3">{c.description}</p>}
              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <span className="font-semibold text-primary-600">{Number(c.price).toLocaleString()} so'm</span>
                <span>{c.duration} oy</span>
              </div>
              {c.teacher && (
                <p className="text-xs text-gray-400 mb-4">👨‍🏫 {c.teacher.firstName} {c.teacher.lastName}</p>
              )}
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" className="flex-1" icon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => openEdit(c)}>
                  Tahrirlash
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(c.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
          {courses.length === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Kurs topilmadi. "Kurs qo'shish" tugmasini bosing.</p>
            </div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editC ? "Kursni tahrirlash" : "Yangi kurs qo'shish"}>
        <div className="space-y-3">
          <Input label="Kurs nomi *" placeholder="Masalan: Python dasturlash" value={form.name} onChange={setF('name')} />
          <Textarea label="Tavsif" placeholder="Kurs haqida qisqacha..." value={form.description} onChange={setF('description')} rows={3} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Narxi (so'm) *" type="number" placeholder="500000" value={form.price} onChange={setF('price')} />
            <Input label="Davomiyligi (oy) *" type="number" placeholder="3" value={form.duration} onChange={setF('duration')} />
          </div>
          <Select
            label="O'qituvchi"
            options={teacherOptions}
            value={form.teacherId}
            onChange={e => setForm(f => ({ ...f, teacherId: e.target.value }))}
          />
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded text-primary-600"
            />
            <span className="text-sm font-medium">Faol kurs</span>
          </label>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleSave}>{editC ? 'Saqlash' : "Qo'shish"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
