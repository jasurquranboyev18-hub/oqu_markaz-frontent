import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { applicationsApi } from '../../api/services';
import { Spinner, Table, Pagination, Badge, Modal, Button } from '../../components/ui';
import toast from 'react-hot-toast';

function pl(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return d;
  return d.data ?? d.applications ?? [];
}
function pm(res: any) {
  const d = res?.data?.data ?? res?.data ?? {};
  return { page: d.page ?? 1, totalPages: d.totalPages ?? 1 };
}

export default function AdminApplicationsPage() {
  const [apps, setApps]     = useState<any[]>([]);
  const [meta, setMeta]     = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState<{ app: any; action: 'APPROVED' | 'REJECTED' } | null>(null);
  const [note, setNote]     = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await applicationsApi.getAll(page, 15);
      setApps(pl(res));
      setMeta(pm(res));
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAction = async () => {
    if (!actionModal) return;
    setSaving(true);
    try {
      await applicationsApi.updateStatus(actionModal.app.id, { status: actionModal.action, note: note || undefined });
      toast.success(actionModal.action === 'APPROVED' ? 'Tasdiqlandi' : 'Rad etildi');
      setActionModal(null); setNote(''); load(meta.page);
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Arizalar</h1>
        <p className="text-gray-500 text-sm">Kurs arizalarini ko'rib chiqish</p>
      </div>
      <div className="card">
        {loading ? <Spinner /> : (
          <>
            <Table headers={['Talaba', 'Kurs', 'Holat', 'Xabar', 'Sana', 'Amallar']}>
              {apps.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-sm">{a.user?.firstName} {a.user?.lastName}</p>
                    <p className="text-xs text-gray-400">{a.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm">{a.course?.name}</td>
                  <td className="px-4 py-3"><Badge status={a.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-xs">
                    <p className="line-clamp-2">{a.message || '—'}</p>
                    {a.note && <p className="text-xs text-primary-500 mt-0.5">Admin: {a.note}</p>}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                    {new Date(a.createdAt).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="px-4 py-3">
                    {a.status === 'PENDING' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setActionModal({ app: a, action: 'APPROVED' }); setNote(''); }}
                          className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg" title="Tasdiqlash"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => { setActionModal({ app: a, action: 'REJECTED' }); setNote(''); }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="Rad etish"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
            {apps.length === 0 && <p className="text-center py-8 text-gray-400">Ariza topilmadi</p>}
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
          </>
        )}
      </div>

      <Modal
        open={!!actionModal}
        onClose={() => setActionModal(null)}
        title={actionModal?.action === 'APPROVED' ? "Arizani tasdiqlash" : "Arizani rad etish"}
        size="sm"
      >
        <div className="space-y-4">
          <div className={`rounded-xl p-3 ${actionModal?.action === 'APPROVED' ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className="text-sm font-medium">{actionModal?.app?.user?.firstName} {actionModal?.app?.user?.lastName}</p>
            <p className="text-xs text-gray-500">{actionModal?.app?.course?.name} kursi</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Izoh (ixtiyoriy)</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={3}
              placeholder="Izoh qoldiring..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setActionModal(null)}>Bekor</Button>
            <Button
              variant={actionModal?.action === 'APPROVED' ? 'primary' : 'danger'}
              loading={saving}
              onClick={handleAction}
            >
              {actionModal?.action === 'APPROVED' ? 'Tasdiqlash' : 'Rad etish'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
