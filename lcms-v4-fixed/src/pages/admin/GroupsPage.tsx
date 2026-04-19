import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Users, ChevronDown, ChevronUp, UserPlus, UserMinus } from 'lucide-react';
import { groupsApi, coursesApi, teachersApi, usersApi } from '../../api/services';
import { Button, Spinner, Modal, Input, Select, Badge } from '../../components/ui';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? d.groups ?? d.courses ?? d.teachers ?? d.users ?? [];
}

export default function AdminGroupsPage() {
  const [groups, setGroups]     = useState<any[]>([]);
  const [courses, setCourses]   = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editG, setEditG]       = useState<any>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [addMemberModal, setAddMemberModal] = useState<any>(null);
  const [selectedUser, setSelectedUser]     = useState('');
  const [saving, setSaving]     = useState(false);
  const [form, setForm]         = useState({ name: '', courseId: '', teacherId: '', startDate: '', endDate: '', capacity: '20' });

  const load = async () => {
    setLoading(true);
    try {
      const [gRes, cRes, tRes, uRes] = await Promise.all([
        groupsApi.getAll(1, 100), coursesApi.getAll(1, 100),
        teachersApi.getAll(1, 100), usersApi.getAll(1, 200)
      ]);
      setGroups(pl(gRes));
      setCourses(pl(cRes));
      // teachers special format
      const td = tRes?.data?.data ?? tRes?.data ?? {};
      setTeachers(Array.isArray(td) ? td : (td.teachers ?? td.data ?? []));
      setAllUsers(pl(uRes));
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditG(null);
    setForm({ name: '', courseId: courses[0]?.id || '', teacherId: '', startDate: '', endDate: '', capacity: '20' });
    setModal(true);
  };
  const openEdit = (g: any) => {
    setEditG(g);
    setForm({
      name: g.name, courseId: g.courseId, teacherId: g.teacherId || '',
      startDate: g.startDate?.slice(0, 10) || '', endDate: g.endDate?.slice(0, 10) || '',
      capacity: String(g.capacity),
    });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.courseId || !form.startDate || !form.endDate) {
      toast.error("Nom, kurs, boshlanish va tugash sanasi majburiy"); return;
    }
    setSaving(true);
    try {
      const data: any = {
        name: form.name, courseId: form.courseId,
        startDate: new Date(form.startDate).toISOString(),
        endDate:   new Date(form.endDate).toISOString(),
        capacity:  Number(form.capacity),
      };
      if (form.teacherId) data.teacherId = form.teacherId;

      if (editG) { await groupsApi.update(editG.id, data); toast.success('Yangilandi'); }
      else        { await groupsApi.create(data);           toast.success('Guruh yaratildi!'); }
      setModal(false); load();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try { await groupsApi.remove(id); toast.success("O'chirildi"); load(); }
    catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
  };

  const handleAddMember = async () => {
    if (!selectedUser || !addMemberModal) { toast.error('Talaba tanlang'); return; }
    try {
      await groupsApi.addMember(addMemberModal.id, { userId: selectedUser });
      toast.success("Talaba qo'shildi");
      setAddMemberModal(null); setSelectedUser(''); load();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
  };

  const handleRemoveMember = async (groupId: string, userId: string) => {
    if (!confirm("Guruhdan chiqarishni tasdiqlaysizmi?")) return;
    try { await groupsApi.removeMember(groupId, userId); toast.success('Chiqarildi'); load(); }
    catch { toast.error('Xato'); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const courseOpts  = [{ value: '', label: 'Kurs tanlang *' }, ...courses.map(c => ({ value: c.id, label: c.name }))];
  const teacherOpts = [{ value: '', label: "O'qituvchi tanlang" }, ...teachers.map(t => ({ value: t.id, label: `${t.firstName} ${t.lastName}` }))];
  const userOpts    = [
    { value: '', label: 'Talaba tanlang' },
    ...allUsers.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName} (${u.email})` }))
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Guruhlar</h1>
          <p className="text-gray-500 text-sm">Guruhlarni boshqarish</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Guruh qo'shish</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {groups.map(g => (
            <div key={g.id} className="card p-0 overflow-hidden">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{g.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5 flex-wrap">
                      <span>{g.course?.name}</span>
                      {g.teacher && <span>· {g.teacher.firstName} {g.teacher.lastName}</span>}
                      <span>· {g.members?.length || 0}/{g.capacity} o'quvchi</span>
                      <span>· {new Date(g.startDate).toLocaleDateString('uz-UZ')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge status={g.isActive ? 'APPROVED' : 'REJECTED'} />
                  <button onClick={() => openEdit(g)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="Tahrirlash">✏️</button>
                  <button onClick={() => { setAddMemberModal(g); setSelectedUser(''); }} className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg" title="Talaba qo'shish">
                    <UserPlus className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(g.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="O'chirish">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setExpanded(expanded === g.id ? null : g.id)} className="p-1.5 text-gray-400 hover:bg-gray-50 rounded-lg">
                    {expanded === g.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {expanded === g.id && (
                <div className="border-t bg-gray-50 p-4">
                  {g.members?.length > 0 ? (
                    <>
                      <h4 className="text-sm font-semibold text-gray-600 mb-2">A'zolar ({g.members.length})</h4>
                      <div className="space-y-2">
                        {g.members.map((m: any) => (
                          <div key={m.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xs">
                                {m.user?.firstName?.[0]?.toUpperCase()}
                              </div>
                              <span className="text-sm font-medium">{m.user?.firstName} {m.user?.lastName}</span>
                              <span className="text-xs text-gray-400">{m.user?.email}</span>
                            </div>
                            <button onClick={() => handleRemoveMember(g.id, m.userId)} className="p-1 text-red-400 hover:text-red-600" title="Chiqarish">
                              <UserMinus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-2">Guruhda hali a'zo yo'q</p>
                  )}
                </div>
              )}
            </div>
          ))}
          {groups.length === 0 && <p className="text-center py-16 text-gray-400">Guruh topilmadi</p>}
        </div>
      )}

      {/* Guruh yaratish/tahrirlash modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editG ? "Guruhni tahrirlash" : "Yangi guruh qo'shish"}>
        <div className="space-y-3">
          <Input label="Guruh nomi *" placeholder="Masalan: Python-1-guruh" value={form.name} onChange={set('name')} />
          <Select label="Kurs *" options={courseOpts} value={form.courseId} onChange={set('courseId')} />
          <Select label="O'qituvchi" options={teacherOpts} value={form.teacherId} onChange={set('teacherId')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Boshlanish *" type="date" value={form.startDate} onChange={set('startDate')} />
            <Input label="Tugash *" type="date" value={form.endDate} onChange={set('endDate')} />
          </div>
          <Input label="Sig'imi (max o'quvchi)" type="number" value={form.capacity} onChange={set('capacity')} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Bekor</Button>
            <Button loading={saving} onClick={handleSave}>{editG ? 'Saqlash' : "Yaratish"}</Button>
          </div>
        </div>
      </Modal>

      {/* A'zo qo'shish modal */}
      <Modal open={!!addMemberModal} onClose={() => setAddMemberModal(null)} title={`"${addMemberModal?.name}" guruhiga talaba qo'shish`} size="sm">
        <div className="space-y-4">
          <Select label="Talaba *" options={userOpts} value={selectedUser}
            onChange={e => setSelectedUser(e.target.value)} />
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setAddMemberModal(null)}>Bekor</Button>
            <Button icon={<UserPlus className="w-4 h-4" />} onClick={handleAddMember}>Qo'shish</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
