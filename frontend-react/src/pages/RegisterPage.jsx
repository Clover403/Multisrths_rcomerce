import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, Loader2, ArrowRight } from 'lucide-react';
import api from '../services/api';

function RegisterPage() {
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(pwd);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword(password)) {
      toast.error('Password harus minimal 8 karakter dan mengandung huruf besar, huruf kecil, angka, dan karakter khusus', { duration: 5000 });
      return;
    }
    
    setLoading(true);
    try {
      // Kirim role: "Pelanggan" (default) - backend akan set otomatis
      await api.post('/auth/register', { name, email, password });
      toast.success('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (error) {
      const message = error.response?.data?.message || 'Registrasi gagal';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 font-sans">
      {/* Left Side - Brand/Info (DITAMBAHKAN TEKS HIASAN) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Image Overlay */}
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://i.pinimg.com/736x/ce/bc/ae/cebcae2da73e137b0761178b6b3c777f.jpg')] bg-cover bg-center opacity-10"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-2xl font-bold tracking-tight mb-2">
            <div className="p-2 bg-blue-500 rounded-lg shadow-lg shadow-blue-500/30">
              <Package className="w-6 h-6 text-white" />
            </div>
            MultiArtha
          </div>
          <p className="text-slate-400">Sistem Manajemen Inventaris Terpadu</p>
        </div>

        {/* Teks Hiasan / Quote di Tengah Sisi Kiri */}
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight mb-6">
            Kelola Inventaris Anda <span className="text-blue-400">Lebih Cerdas.</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            Bergabunglah dengan ribuan bisnis yang telah mengoptimalkan rantai pasok mereka dengan MultiArtha. Efisiensi dimulai dari sini.
          </p>
          <div className="mt-8 flex gap-4">
             <div className="h-1 w-12 bg-blue-500 rounded-full"></div>
             <div className="h-1 w-4 bg-blue-500 rounded-full"></div>
             <div className="h-1 w-4 bg-blue-500 rounded-full"></div>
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
          <h1 className="text-2xl font-bold text-slate-900">Buat Akun</h1>
          <p className="text-slate-500 text-sm mt-1">
            Daftar untuk mulai menggunakan sistem
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="text"
            placeholder="Nama lengkap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl text-white font-semibold bg-blue-400 hover:bg-blue-500 transition shadow-md flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                Daftar
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link to="/login" className="text-blue-500 font-semibold hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  </div>
);


}

export default RegisterPage;