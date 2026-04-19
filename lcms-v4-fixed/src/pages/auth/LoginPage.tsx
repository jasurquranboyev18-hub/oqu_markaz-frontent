import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../../api/services';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui';
import toast from 'react-hot-toast';

type LoginType = 'user' | 'teacher';

export default function LoginPage() {
  const [type, setType]       = useState<LoginType>('user');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth }           = useAuthStore();
  const navigate              = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Email va parolni kiriting"); return; }
    setLoading(true);
    try {
      let res: any;
      if (type === 'teacher') {
        res = await authApi.teacherLogin({ email, password });
        // Backend: { success, data: { teacher, role, accessToken, refreshToken } }
        const d = res.data?.data ?? res.data;
        setAuth({ user: d.teacher, role: 'TEACHER', accessToken: d.accessToken, refreshToken: d.refreshToken });
        toast.success('Xush kelibsiz!');
        navigate('/teacher');
      } else {
        res = await authApi.login({ email, password });
        const d = res.data?.data ?? res.data;
        setAuth({ user: d.user, role: d.user.role, accessToken: d.accessToken, refreshToken: d.refreshToken });
        toast.success('Xush kelibsiz!');
        if (d.user.role === 'ADMIN') navigate('/admin');
        else navigate('/student');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || 'Email yoki parol noto\'g\'ri';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 rounded-2xl mb-4 shadow-lg">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">LCMS</h1>
          <p className="text-white/60 mt-1">O'quv Markaz Boshqaruv Tizimi</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Tab */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {(['user', 'teacher'] as LoginType[]).map(t => (
              <button key={t}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${type === t ? 'bg-white shadow text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setType(t)}
              >
                {t === 'user' ? 'Talaba / Admin' : "O'qituvchi"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" placeholder="email@example.com" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parol</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full justify-center py-2.5 mt-2">
              Kirish
            </Button>
          </form>

          {/* Demo login info */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
            <p className="font-medium mb-1">Demo kirish:</p>
            <p>Admin: <span className="font-mono"> jasurquranboyev18@gmail.com</span> / <span className="font-mono">080808</span></p>
            <p>O'qituvchi: <span className="font-mono">Muhammadali@gmail.com</span> / <span className="font-mono">123456</span></p>
            <p>Talaba: <span className="font-mono">jasurbekquranboyev@gmail.com</span> / <span className="font-mono">080808</span></p>
          </div>

          {type === 'user' && (
            <p className="text-center text-sm text-gray-500 mt-4">
              Hisobingiz yo'qmi?{' '}
              <Link to="/register" className="text-primary-600 hover:underline font-medium">Ro'yxatdan o'ting</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
