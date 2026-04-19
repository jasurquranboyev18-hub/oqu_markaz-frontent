import React, { useEffect, useState } from 'react';
import { Users, BookOpen, Bell, Plus, Send, ClipboardList, ChevronDown, ChevronUp, FileText, Link as LinkIcon, Check, Eye } from 'lucide-react';
import { teachersApi, notificationsApi, lessonsApi, homeworkApi, groupsApi } from '../../api/services';
import { StatCard, Spinner, Badge, Input, Textarea, Button, Modal, Select } from '../../components/ui';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

// ===== Teacher Dashboard =====
export function TeacherDashboard() {
  const { user }              = useAuthStore();
  const [groups, setGroups]   = useState<any[]>([]);
  const [notifCount, setNotifCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [tRes, nRes] = await Promise.all([
          teachersApi.getMe(),
          notificationsApi.getMe(1, 5),
        ]);
        const td = tRes?.data?.data ?? tRes?.data;
        setGroups(Array.isArray(td?.groups) ? td.groups : []);
        const nd = nRes?.data?.data ?? nRes?.data;
        setNotifCount(nd?.unread ?? 0);
      } catch {
        try {
          const id = (user as any)?.id;
          if (id) {
            const tRes = await teachersApi.getOne(id);
            const td   = tRes?.data?.data ?? tRes?.data;
            setGroups(Array.isArray(td?.groups) ? td.groups : []);
          }
        } catch { toast.error('Ma\'lumotlarni yuklashda xato'); }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <Spinner size="lg" />;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Xush kelibsiz, {(user as any)?.firstName}! 👋</h1>
        <p className="text-gray-500 text-sm mt-1">O'qituvchi kabineti</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <StatCard title="Guruhlarim"       value={groups.length} icon={<Users className="w-6 h-6" />} color="text-blue-500"   />
        <StatCard title="O'qilmagan xabar" value={notifCount}    icon={<Bell  className="w-6 h-6" />} color="text-yellow-500" />
      </div>
      <div className="card">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" /> Guruhlarim
        </h2>
        {groups.length === 0 ? (
          <p className="text-gray-400 text-sm py-4 text-center">Guruh biriktirilmagan</p>
        ) : (
          <div className="space-y-2">
            {groups.map((g: any) => (
              <div key={g.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                <div>
                  <p className="font-medium text-sm">{g.name}</p>
                  <p className="text-xs text-gray-400">
                    {g.course?.name}{g._count?.members != null ? ` · ${g._count.members} talaba` : ''}
                  </p>
                </div>
                <Badge status={g.isActive ? 'APPROVED' : 'REJECTED'} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ===== Teacher Groups (dars qo'shish + uyga vazifa + xabar yuborish) =====
export function TeacherGroupsPage() {
  const { user }                = useAuthStore();
  const [groups, setGroups]     = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [membersMap, setMembersMap]   = useState<Record<string, any[]>>({});
  const [lessonsMap, setLessonsMap]   = useState<Record<string, any[]>>({});
  const [loadingGroup, setLoadingGroup] = useState<string | null>(null);

  // Lesson modal
  const [lessonModal, setLessonModal] = useState<{ groupId: string } | null>(null);
  const [lessonForm, setLessonForm]   = useState({ title: '', description: '', videoUrl: '', orderIndex: '1' });
  const [lSaving, setLSaving]         = useState(false);

  // Homework modal
  const [hwModal, setHwModal]   = useState<{ lesson: any } | null>(null);
  const [hwLessons, setHwLessons] = useState<any[]>([]);
  const [hwForm, setHwForm]     = useState({ lessonId: '', description: '' });
  const [hSaving, setHSaving]   = useState(false);

  // Notification modal — guruh a'zolariga xabar
  const [notifModal, setNotifModal] = useState<{ group: any; members: any[] } | null>(null);
  const [notifForm, setNotifForm]   = useState({ title: '', message: '', type: 'INFO' });
  const [nSaving, setNSaving]       = useState(false);

  // Homework list modal
  const [hwListModal, setHwListModal] = useState<{ lesson: any; homeworks: any[] } | null>(null);
  const [hwLoading, setHwLoading]     = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await teachersApi.getMe();
        const td  = res?.data?.data ?? res?.data;
        setGroups(Array.isArray(td?.groups) ? td.groups : []);
      } catch {
        try {
          const id = (user as any)?.id;
          if (id) {
            const res = await teachersApi.getOne(id);
            const td  = res?.data?.data ?? res?.data;
            setGroups(Array.isArray(td?.groups) ? td.groups : []);
          }
        } catch { toast.error('Xato yuz berdi'); }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const handleExpand = async (groupId: string) => {
    if (expanded === groupId) { setExpanded(null); return; }
    setExpanded(groupId);
    if (membersMap[groupId] && lessonsMap[groupId]) return;
    setLoadingGroup(groupId);
    try {
      const [gRes, lRes] = await Promise.all([
        groupsApi.getOne(groupId),
        lessonsApi.getByGroup(groupId),
      ]);
      const gd = gRes?.data?.data ?? gRes?.data;
      const ld = lRes?.data?.data ?? lRes?.data;
      setMembersMap(m => ({ ...m, [groupId]: gd?.members ?? [] }));
      const lessons = Array.isArray(ld) ? ld : (ld?.lessons ?? ld?.data ?? []);
      setLessonsMap(l => ({ ...l, [groupId]: lessons }));
    } catch {} finally { setLoadingGroup(null); }
  };

  // Yangi dars qo'shish
  const handleAddLesson = async () => {
    if (!lessonModal || !lessonForm.title.trim()) { toast.error('Dars nomi majburiy'); return; }
    setLSaving(true);
    try {
      await lessonsApi.create({
        groupId:    lessonModal.groupId,
        title:      lessonForm.title.trim(),
        description:lessonForm.description.trim() || undefined,
        videoUrl:   lessonForm.videoUrl.trim() || undefined,
        orderIndex: Number(lessonForm.orderIndex) || 1,
      });
      toast.success('Dars muvaffaqiyatli qo\'shildi!');
      setLessonModal(null);
      setLessonForm({ title: '', description: '', videoUrl: '', orderIndex: '1' });
      // darslarni yangilash
      const lRes = await lessonsApi.getByGroup(lessonModal.groupId);
      const ld   = lRes?.data?.data ?? lRes?.data;
      const lessons = Array.isArray(ld) ? ld : (ld?.lessons ?? ld?.data ?? []);
      setLessonsMap(l => ({ ...l, [lessonModal.groupId]: lessons }));
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Dars qo\'shishda xato');
    } finally { setLSaving(false); }
  };

  // Uyga vazifa berish — dars tanlash va tavsif
  const openHwModal = async (groupId: string) => {
    const lessons = lessonsMap[groupId] || [];
    setHwLessons(lessons);
    setHwForm({ lessonId: lessons[0]?.id || '', description: '' });
    setHwModal({ lesson: null });
  };

  // O'qituvchi tarafdan guruh a'zolariga notification yuborish
  const handleSendGroupNotif = async () => {
    if (!notifModal || !notifForm.title.trim() || !notifForm.message.trim()) {
      toast.error("Sarlavha va xabar matnini to'ldiring"); return;
    }
    const members = notifModal.members;
    if (members.length === 0) { toast.error('Guruhda talaba yo\'q'); return; }
    setNSaving(true);
    try {
      // FIX: Backend /notifications/group/:groupId endpointi ishlatiladi
      const res = await notificationsApi.notifyGroup(notifModal.group.id, {
        title:   notifForm.title.trim(),
        message: notifForm.message.trim(),
        type:    notifForm.type,
      });
      const d = res?.data?.data ?? res?.data;
      toast.success(d?.message ?? `${members.length} ta talabaga xabar yuborildi!`);
      setNotifModal(null);
      setNotifForm({ title: '', message: '', type: 'INFO' });
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xabar yuborishda xato');
    } finally { setNSaving(false); }
  };

  // Talabalar yuborgan vazifalarni ko'rish
  const handleViewHomeworks = async (lesson: any) => {
    setHwLoading(true);
    try {
      const res = await homeworkApi.getByLesson(lesson.id);
      const d   = res?.data?.data ?? res?.data;
      const hws = Array.isArray(d) ? d : (d?.homeworks ?? d?.data ?? []);
      setHwListModal({ lesson, homeworks: hws });
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Vazifalarni yuklashda xato');
    } finally { setHwLoading(false); }
  };

  const setLF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setLessonForm(f => ({ ...f, [k]: e.target.value }));
  const setNF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setNotifForm(f => ({ ...f, [k]: e.target.value }));

  const typeOpts = [
    { value: 'INFO',    label: "ℹ️ Ma'lumot"      },
    { value: 'SUCCESS', label: '✅ Muvaffaqiyat'   },
    { value: 'WARNING', label: '⚠️ Ogohlantirish' },
    { value: 'ERROR',   label: '❌ Muhim'          },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Guruhlarim</h1>
        <p className="text-gray-500 text-sm">Darslar, vazifalar va xabarlar</p>
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {groups.map(g => (
            <div key={g.id} className="card p-0 overflow-hidden">
              {/* Guruh header */}
              <button
                onClick={() => handleExpand(g.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{g.name}</h3>
                    <p className="text-xs text-gray-500">
                      {g.course?.name}
                      {g._count?.members != null ? ` · ${g._count.members} talaba` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={g.isActive ? 'APPROVED' : 'REJECTED'} />
                  {expanded === g.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </div>
              </button>

              {/* Expanded kontent */}
              {expanded === g.id && (
                <div className="border-t bg-gray-50">
                  {loadingGroup === g.id ? <div className="p-4"><Spinner /></div> : (
                    <div className="p-4 space-y-4">
                      {/* Action tugmalar */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          icon={<Plus className="w-3.5 h-3.5" />}
                          onClick={() => {
                            const lessons = lessonsMap[g.id] || [];
                            setLessonForm({ title: '', description: '', videoUrl: '', orderIndex: String(lessons.length + 1) });
                            setLessonModal({ groupId: g.id });
                          }}
                        >
                          Dars qo'shish
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Bell className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setNotifForm({ title: '', message: '', type: 'INFO' });
                            setNotifModal({ group: g, members: membersMap[g.id] ?? [] });
                          }}
                        >
                          Xabar yuborish
                        </Button>
                      </div>

                      {/* Darslar ro'yhati */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                          <BookOpen className="w-4 h-4" /> Darslar ({(lessonsMap[g.id] ?? []).length})
                        </h4>
                        {(lessonsMap[g.id] ?? []).length === 0 ? (
                          <p className="text-sm text-gray-400 text-center py-3 bg-white rounded-lg">Hali dars qo'shilmagan</p>
                        ) : (
                          <div className="space-y-1.5">
                            {(lessonsMap[g.id] ?? []).map((lesson: any, idx: number) => (
                              <div key={lesson.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className="text-xs font-bold text-indigo-500 w-5">{idx + 1}</span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{lesson.title}</p>
                                    {lesson.videoUrl && (
                                      <a href={lesson.videoUrl} target="_blank" rel="noreferrer"
                                        className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                                        <LinkIcon className="w-3 h-3" /> Video
                                      </a>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleViewHomeworks(lesson)}
                                  className="flex items-center gap-1 text-xs text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded-lg ml-2"
                                  title="Talabalar yuborgan vazifalar"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Vazifalar
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* A'zolar ro'yhati */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                          <Users className="w-4 h-4" /> A'zolar ({(membersMap[g.id] ?? []).length})
                        </h4>
                        {(membersMap[g.id] ?? []).length === 0 ? (
                          <p className="text-sm text-gray-400 text-center py-3 bg-white rounded-lg">Guruhda hali a'zo yo'q</p>
                        ) : (
                          <div className="space-y-1.5">
                            {(membersMap[g.id] ?? []).map((m: any) => (
                              <div key={m.id} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2">
                                <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xs">
                                  {m.user?.firstName?.[0]?.toUpperCase()}
                                </div>
                                <span className="text-sm font-medium">{m.user?.firstName} {m.user?.lastName}</span>
                                <span className="text-xs text-gray-400 ml-auto">{m.user?.email}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          {groups.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Sizga guruh biriktirilmagan</p>
            </div>
          )}
        </div>
      )}

      {/* Yangi dars qo'shish modali */}
      <Modal open={!!lessonModal} onClose={() => setLessonModal(null)} title="Yangi dars qo'shish">
        <div className="space-y-3">
          <Input label="Dars nomi *" placeholder="Masalan: 1-dars: Python asoslari" value={lessonForm.title} onChange={setLF('title')} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tavsif (ixtiyoriy)</label>
            <textarea value={lessonForm.description} onChange={setLF('description')} rows={3}
              placeholder="Dars haqida qisqacha..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
          </div>
          <Input label="Video URL (ixtiyoriy)" placeholder="https://youtube.com/watch?v=..." value={lessonForm.videoUrl} onChange={setLF('videoUrl')} />
          <Input label="Tartib raqami" type="number" placeholder="1" value={lessonForm.orderIndex} onChange={setLF('orderIndex')} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setLessonModal(null)}>Bekor</Button>
            <Button loading={lSaving} onClick={handleAddLesson} icon={<Plus className="w-4 h-4" />}>Qo'shish</Button>
          </div>
        </div>
      </Modal>

      {/* Guruhga xabar yuborish modali */}
      <Modal open={!!notifModal} onClose={() => setNotifModal(null)} title={`"${notifModal?.group?.name}" guruhiga xabar`}>
        <div className="space-y-3">
          {notifModal && (
            <div className="bg-blue-50 rounded-lg px-3 py-2 text-sm text-blue-700">
              {notifModal.members.length > 0
                ? `${notifModal.members.length} ta talabaga yuboriladi`
                : '⚠️ Guruhda hali talaba yo\'q'}
            </div>
          )}
          <Select label="Tur" options={[
            { value: 'INFO',    label: "ℹ️ Ma'lumot"      },
            { value: 'SUCCESS', label: '✅ Muvaffaqiyat'   },
            { value: 'WARNING', label: '⚠️ Ogohlantirish' },
            { value: 'ERROR',   label: '❌ Muhim'          },
          ]} value={notifForm.type} onChange={setNF('type')} />
          <Input label="Sarlavha *" placeholder="Masalan: Dars bekor qilindi" value={notifForm.title} onChange={setNF('title')} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Xabar matni *</label>
            <textarea value={notifForm.message} onChange={setNF('message')} rows={4}
              placeholder="Talabalar uchun xabar..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setNotifModal(null)}>Bekor</Button>
            <Button loading={nSaving} onClick={handleSendGroupNotif} icon={<Send className="w-4 h-4" />}>
              Yuborish
            </Button>
          </div>
        </div>
      </Modal>

      {/* Talabalar yuborgan vazifalarni ko'rish */}
      <Modal
        open={!!hwListModal}
        onClose={() => setHwListModal(null)}
        title={hwLoading ? 'Yuklanmoqda...' : `"${hwListModal?.lesson?.title}" — Vazifalar`}
      >
        {hwLoading ? <Spinner /> : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {(hwListModal?.homeworks ?? []).length === 0 ? (
              <p className="text-center py-8 text-gray-400">Hali vazifa yuborilmagan</p>
            ) : (
              (hwListModal?.homeworks ?? []).map((hw: any) => (
                <div key={hw.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs">
                      {hw.user?.firstName?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium text-sm">{hw.user?.firstName} {hw.user?.lastName}</span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {new Date(hw.createdAt).toLocaleDateString('uz-UZ')}
                    </span>
                  </div>
                  {hw.message && <p className="text-sm text-gray-700 mt-1">{hw.message}</p>}
                  {hw.fileUrl && (
                    <a href={hw.fileUrl} target="_blank" rel="noreferrer"
                      className="text-xs text-blue-500 hover:underline flex items-center gap-1 mt-1">
                      <LinkIcon className="w-3 h-3" /> {hw.fileUrl}
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

// ===== Teacher Notifications =====
export function TeacherNotificationsPage() {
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Bildirishnomalar</h1>
        {notifs.some(n => !n.isRead) && (
          <button onClick={handleReadAll} className="text-sm text-primary-600 hover:underline">
            Barchasini o'qilgan deb belgilash
          </button>
        )}
      </div>
      {loading ? <Spinner /> : (
        <div className="space-y-2">
          {notifs.map(n => (
            <div
              key={n.id}
              className={`card p-4 cursor-pointer hover:bg-gray-50 transition-colors ${!n.isRead ? 'border-l-4 border-indigo-500' : ''}`}
              onClick={() => !n.isRead && handleRead(n.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  n.type === 'SUCCESS' ? 'bg-green-100 text-green-600' :
                  n.type === 'WARNING' ? 'bg-yellow-100 text-yellow-600' :
                  n.type === 'ERROR'   ? 'bg-red-100 text-red-600' :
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
                {!n.isRead && <span className="w-2 h-2 bg-indigo-500 rounded-full mt-2 flex-shrink-0" />}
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

// ===== Teacher Profile =====
export function TeacherProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    firstName: (user as any)?.firstName || '',
    lastName:  (user as any)?.lastName  || '',
    phone:     (user as any)?.phone     || '',
    bio:       (user as any)?.bio       || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await teachersApi.getMe();
        const d   = res?.data?.data ?? res?.data;
        if (d) {
          updateUser(d);
          setForm({ firstName: d.firstName||'', lastName: d.lastName||'', phone: d.phone||'', bio: d.bio||'' });
        }
      } catch {
        try {
          const id = (user as any)?.id;
          if (id) {
            const res = await teachersApi.getOne(id);
            const d   = res?.data?.data ?? res?.data;
            if (d) {
              updateUser(d);
              setForm({ firstName: d.firstName||'', lastName: d.lastName||'', phone: d.phone||'', bio: d.bio||'' });
            }
          }
        } catch {}
      }
    };
    fetchMe();
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('Ism va familiya majburiy'); return;
    }
    setSaving(true);
    try {
      const res = await teachersApi.updateMe(form);
      const d   = res?.data?.data ?? res?.data;
      if (d) updateUser(d);
      toast.success('Profil muvaffaqiyatli yangilandi!');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Profilni yangilashda xato');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Profilim</h1>
      <div className="card max-w-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-2xl">
            {(user as any)?.firstName?.[0]?.toUpperCase() || 'T'}
          </div>
          <div>
            <h2 className="font-semibold text-lg">{(user as any)?.firstName} {(user as any)?.lastName}</h2>
            <p className="text-gray-500 text-sm">{(user as any)?.email}</p>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">O'qituvchi</span>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Ism *"      value={form.firstName} onChange={set('firstName')} />
            <Input label="Familiya *" value={form.lastName}  onChange={set('lastName')}  />
          </div>
          <Input label="Telefon" placeholder="+998 90 000 00 00" value={form.phone} onChange={set('phone')} />
          <Textarea label="Bio" placeholder="O'qituvchi haqida qisqacha..." value={form.bio} onChange={set('bio')} rows={3} />
          <Button loading={saving} onClick={handleSave} className="w-full justify-center py-2.5">
            Saqlash
          </Button>
        </div>
      </div>
    </div>
  );
}
