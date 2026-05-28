import React, { useState } from 'react';
import { login, register } from '../lib/firebase';
import { Lock, Eye, EyeOff, UserPlus } from 'lucide-react';

export function Login({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [email, setEmail] = useState('admin@martarapiin.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Trim to prevent accidental spaces
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();
      
      let success = false;
      if (isRegisterMode) {
         success = await register(trimmedEmail, trimmedPassword);
      } else {
         success = await login(trimmedEmail, trimmedPassword);
      }

      if (success) {
        onLoginSuccess();
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('Login gagal. Pastikan email dan password sesuai. (Error: ' + err.message + ')');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah digunakan. Silakan login.');
      } else if (err.code === 'auth/operation-not-allowed') {
         setError('Error: Metode Login Email/Password belum diaktifkan di Firebase Console > Authentication > Sign-in method.');
      } else {
        setError('Terjadi kesalahan: ' + err.message);
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-8">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 bg-[#ab2e63] rounded-2xl flex items-center justify-center text-white mb-4">
            {isRegisterMode ? <UserPlus className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Sistem Nota Digital</h2>
          <p className="text-slate-500 text-sm mt-2 text-center">
            {isRegisterMode ? 'Buat akun baru di Firebase' : 'Login menggunakan akun yang dibuat di Firebase'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full text-center font-mono text-lg p-4 border-2 border-slate-200 rounded-xl focus:border-[#ab2e63] focus:ring-4 focus:ring-[#ab2e63]/20 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••"
                className={`w-full text-center font-mono ${!showPassword ? 'tracking-[0.5em] text-2xl' : 'text-lg'} p-4 border-2 border-slate-200 rounded-xl focus:border-[#ab2e63] focus:ring-4 focus:ring-[#ab2e63]/20 outline-none transition-all`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5"/> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center font-medium bg-red-50 border border-red-100 p-3 rounded-lg overflow-hidden break-words">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ab2e63] hover:bg-[#8f2552] text-white font-bold text-lg p-4 rounded-xl shadow-lg shadow-[#ab2e63]/30 transition-all disabled:opacity-70 mt-4"
          >
            {loading ? 'Memproses...' : (isRegisterMode ? 'Daftar' : 'Masuk')}
          </button>
        </form>

        <div className="mt-6 text-center">
           <button 
             type="button"
             onClick={() => { setIsRegisterMode(!isRegisterMode); setError(''); }}
             className="text-[#ab2e63] hover:text-[#8f2552] text-sm font-semibold"
           >
             {isRegisterMode ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar'}
           </button>
        </div>
      </div>
    </div>
  );
}
