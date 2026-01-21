import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Package, Banknote, Users, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/');
    }
  }, [isLoading, isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Email dan password harus diisi!');
      return;
    }
    
    setLoading(true);
    
    try {
      await login(email, password);
      toast.success('Login berhasil! Selamat datang.');
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
      
      // Tampilkan error yang jelas
      if (error.response) {
        // Error dari backend
        const message = error.response.data?.message || 'Login gagal';
        toast.error(message, { duration: 4000 });
      } else if (error.request) {
        // Network error
        toast.error('Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.', { duration: 5000 });
      } else {
        // Error lainnya
        toast.error('Terjadi kesalahan. Silakan coba lagi.', { duration: 4000 });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 font-sans">
      {/* Left Side - Brand/Info */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-10"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-2xl font-bold tracking-tight mb-2">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            MultiArtha
          </div>
          <p className="text-slate-400">Sistem Manajemen Inventaris Terpadu</p>
        </div>

        <div className="relative z-10">
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
              <Package className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Inventaris</h3>
              <p className="text-sm text-slate-400">Kelola stok barang dengan akurasi tinggi dan real-time.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
              <Banknote className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Penjualan</h3>
              <p className="text-sm text-slate-400">Catat transaksi dan pantau arus kas dengan mudah.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
              <Users className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Pengguna</h3>
              <p className="text-sm text-slate-400">Manajemen hak akses pengguna yang fleksibel.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
              <ShieldCheck className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Keamanan</h3>
              <p className="text-sm text-slate-400">Data Anda aman dengan enkripsi terkini.</p>
            </div>
          </div>
        </div>
        
        <div className="relative z-10 text-sm text-slate-500">
          &copy; {new Date().getFullYear()} MultiArtha System. All rights reserved.
        </div>
      </div>

      {/* RIGHT SIDE */}
<div className="w-full lg:w-1/2 flex items-center justify-center p-8">
  <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-10 border border-blue-100">
    
    <div className="text-center mb-8">
      <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-xl bg-blue-400 text-white shadow-md mb-4">
        <Package className="w-6 h-6" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Selamat Datang</h1>
      <p className="text-slate-500 text-sm mt-1">
        Masuk untuk melanjutkan ke sistem
      </p>
    </div>

    <form onSubmit={handleSubmit} className="space-y-5">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 
                   focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 
                   outline-none transition"
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        className="w-full px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 
                   focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 
                   outline-none transition"
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-xl text-white font-semibold 
                   bg-blue-400 hover:bg-blue-500 transition 
                   shadow-md flex items-center justify-center gap-2 
                   disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            Masuk
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>

    <div className="mt-6 text-center text-sm text-slate-500">
      Belum punya akun?{" "}
      <Link to="/register" className="text-blue-500 font-semibold hover:underline">
        Daftar sekarang
      </Link>
    </div>

  </div>
</div>

    </div>
  );
}

export default LoginPage;
