import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Image as ImageIcon,
  Package,
  DollarSign,
  Box,
  FileText,
  ShieldX
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { productsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

function AdminProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Only Admin can edit products
  const isAdmin = user?.role?.name === 'Admin';
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState({
    name: '',
    description: '',
    imageUrl: '',
    price: '',
    stock: ''
  });

  useEffect(() => {
    // Redirect if not Admin
    if (!isAdmin) {
      toast.error('Hanya Admin yang bisa mengedit produk');
      navigate('/admin/panel');
      return;
    }
    fetchProduct();
  }, [id, isAdmin]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productsApi.getById(id);
      const data = response.data.data;
      setProduct({
        name: data.name || '',
        description: data.description || '',
        imageUrl: data.imageUrl || '',
        price: data.price || '',
        stock: data.stock || 0
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Gagal memuat data produk');
      navigate('/admin/panel');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!product.name || !product.price) {
      toast.error('Nama dan harga produk harus diisi');
      return;
    }

    try {
      setSaving(true);
      await productsApi.update(id, {
        name: product.name,
        description: product.description || null,
        imageUrl: product.imageUrl || null,
        price: parseFloat(product.price),
        stock: parseInt(product.stock) || 0
      });
      toast.success('Produk berhasil diperbarui');
      navigate('/admin/panel');
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error.response?.data?.message || 'Gagal memperbarui produk');
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </DashboardLayout>
    );
  }

  // Show access denied if not Admin
  if (!isAdmin) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
          <ShieldX className="w-20 h-20 mb-4 text-red-400" />
          <p className="text-xl font-medium text-red-600">Akses Ditolak</p>
          <p className="text-sm mt-2">Hanya Admin yang bisa mengedit produk</p>
          <button
            onClick={() => navigate('/admin/panel')}
            className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Kembali ke Panel
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/admin/panel')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Panel</span>
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Edit Produk</h1>
          <p className="text-slate-500 mt-1">Perbarui informasi produk</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Image Preview */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
                <h3 className="font-semibold text-slate-900 mb-4">Preview Gambar</h3>
                <div className="aspect-square rounded-xl bg-slate-100 overflow-hidden">
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div 
                    className={`w-full h-full flex flex-col items-center justify-center text-slate-400 ${product.imageUrl ? 'hidden' : ''}`}
                  >
                    <ImageIcon className="w-12 h-12 mb-2" />
                    <span className="text-sm">Tidak ada gambar</span>
                  </div>
                </div>
                
                {product.price && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-500 mb-1">Harga</p>
                    <p className="text-2xl font-bold text-blue-500">{formatPrice(product.price)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  Informasi Dasar
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Nama Produk *
                    </label>
                    <input
                      type="text"
                      value={product.name}
                      onChange={(e) => setProduct({ ...product, name: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      placeholder="Masukkan nama produk"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      URL Gambar
                    </label>
                    <input
                      type="url"
                      value={product.imageUrl}
                      onChange={(e) => setProduct({ ...product, imageUrl: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
              </div>

              {/* Price & Stock Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Harga & Stok
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Harga (Rp) *
                    </label>
                    <input
                      type="number"
                      value={product.price}
                      onChange={(e) => setProduct({ ...product, price: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      placeholder="0"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Stok
                    </label>
                    <input
                      type="number"
                      value={product.stock}
                      onChange={(e) => setProduct({ ...product, stock: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Description Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  Deskripsi
                </h3>
                
                <textarea
                  value={product.description}
                  onChange={(e) => setProduct({ ...product, description: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
                  rows={5}
                  placeholder="Deskripsi detail produk..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/admin/panel')}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Simpan Perubahan
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default AdminProductDetailPage;
