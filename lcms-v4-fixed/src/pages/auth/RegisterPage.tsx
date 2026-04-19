import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../../api/services';
import { useAuthStore } from '../../store/authStore';
import { Button, Input } from '../../components/ui';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const { setAuth }             = useAuthStore();
  const navigate                = useNavigate();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      toast.error("Barcha majburiy maydonlarni to'ldiring"); return;
    }
    setLoading(true);
    try {
      const res = await authApi.register(form);
      const d   = res.data?.data ?? res.data;
      setAuth({ user: d.user, role: d.user.role, accessToken: d.accessToken, refreshToken: d.refreshToken });
      navigate('/student');
      toast.success("Ro'yxatdan o'tdingiz!");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Ro'yxatdan o'tishda xato");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 rounded-2xl mb-4">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">LCMS</h1>
          <p className="text-white/60 mt-1">Yangi hisob yaratish</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Ism *"      placeholder="Ali"    value={form.firstName} onChange={set('firstName')} />
              <Input label="Familiya *" placeholder="Valiyev" value={form.lastName}  onChange={set('lastName')} />
            </div>
            <Input label="Email *"  type="email" placeholder="ali@example.com"    value={form.email} onChange={set('email')} />
            <Input label="Telefon"  type="tel"   placeholder="+998 90 000 00 00"  value={form.phone} onChange={set('phone')} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parol *</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} placeholder="Kamida 6 ta belgi"
                  value={form.password} onChange={set('password')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" loading={loading} className="w-full justify-center py-2.5 mt-2">
              Ro'yxatdan o'tish
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Hisobingiz bormi?{' '}
            <Link to="/login" className="text-primary-600 hover:underline font-medium">Kirish</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
