import React, { useEffect, useState } from 'react';
import { BookOpen, Clock, DollarSign, Send, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { coursesApi, applicationsApi } from '../../api/services';
import { Spinner, Button, Modal, Badge } from '../../components/ui';
import toast from 'react-hot-toast';

function parseCourses(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.courses ?? d.data ?? [];
}
function parseApps(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.applications ?? d.data ?? [];
}

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [myApps, setMyApps]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState<any>(null);
  const [message, setMessage]       = useState('');
  const [sending, setSending]       = useState(false);

  const loadAll = async () => {
    try {
      // FIX: getAll() ishlatamiz — backend login qilingan uchun faol kurslarni qaytaradi
      const [cRes, aRes] = await Promise.all([
        coursesApi.getAll(1, 100),
        applicationsApi.getMe(),
      ]);
      setCourses(parseCourses(cRes));
      setMyApps(parseApps(aRes));
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Kurslarni yuklashda xato');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []);

  const getApp = (courseId: string) => myApps.find((a: any) => a.courseId === courseId);

  const handleApply = async () => {
    if (!applyModal) return;
    setSending(true);
    try {
      await applicationsApi.apply({ courseId: applyModal.id, message: message || undefined });
      toast.success('Ariza muvaffaqiyatli yuborildi!');
      setApplyModal(null);
      setMessage('');
      // arizalarni yangilash
      const aRes = await applicationsApi.getMe();
      setMyApps(parseApps(aRes));
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Ariza yuborishda xato';
      toast.error(msg);
    } finally { setSending(false); }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Kurslar</h1>
        <p className="text-gray-500 text-sm">Mavjud kurslarga ariza topshiring</p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Hozircha faol kurs mavjud emas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(c => {
            const app = getApp(c.id);
            return (
              <div key={c.id} className="card hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-primary-600" />
                  </div>
                  {app && <Badge status={app.status} />}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{c.name}</h3>
                {c.description && <p className="text-gray-500 text-sm line-clamp-2 mb-3">{c.description}</p>}
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center gap-1 font-semibold text-primary-600">
                    <DollarSign className="w-3.5 h-3.5" />{Number(c.price).toLocaleString()} so'm
                  </span>
                  <span className="flex items-center gap-1 text-gray-400">
                    <Clock className="w-3.5 h-3.5" />{c.duration} oy
                  </span>
                </div>
                {c.teacher && (
                  <p className="text-xs text-gray-400 mb-3">👨‍🏫 {c.teacher.firstName} {c.teacher.lastName}</p>
                )}
                <div className="mt-auto">
                  {app ? (
                    <div className={`rounded-xl p-3 text-sm text-center ${
                      app.status === 'APPROVED' ? 'bg-green-50 border border-green-200' :
                      app.status === 'REJECTED' ? 'bg-red-50 border border-red-200' :
                      'bg-yellow-50 border border-yellow-200'
                    }`}>
                      <div className="flex items-center justify-center gap-1.5 font-medium">
                        {app.status === 'APPROVED' ? <CheckCircle className="w-4 h-4 text-green-500" /> :
                         app.status === 'REJECTED' ? <XCircle className="w-4 h-4 text-red-500" /> :
                         <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />}
                        <Badge status={app.status} />
                      </div>
                      {app.note && <p className="text-xs text-gray-500 mt-1">Admin: {app.note}</p>}
                    </div>
                  ) : (
                    <Button
                      className="w-full justify-center"
                      icon={<Send className="w-4 h-4" />}
                      onClick={() => { setApplyModal(c); setMessage(''); }}
                    >
                      Ariza topshirish
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!applyModal}
        onClose={() => setApplyModal(null)}
        title={`"${applyModal?.name}" kursiga ariza`}
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-primary-50 rounded-xl p-4">
            <p className="font-semibold text-primary-700">{applyModal?.name}</p>
            <div className="flex gap-4 mt-1 text-sm text-primary-600">
              <span>{Number(applyModal?.price).toLocaleString()} so'm/oy</span>
              <span>{applyModal?.duration} oy</span>
            </div>
            {applyModal?.description && (
              <p className="text-xs text-primary-500 mt-1">{applyModal.description}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              O'zingiz haqida (ixtiyoriy)
            </label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={3}
              placeholder="Qo'shimcha ma'lumot yoki savol..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setApplyModal(null)}>Bekor</Button>
            <Button loading={sending} onClick={handleApply} icon={<Send className="w-4 h-4" />}>
              Yuborish
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
