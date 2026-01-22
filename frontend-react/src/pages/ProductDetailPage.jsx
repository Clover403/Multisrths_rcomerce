import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  Minus, 
  Plus, 
  ShoppingCart,
  Package,
  Loader2,
  Image as ImageIcon,
  Check,
  X,
  AlertTriangle
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { productsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Check user role
  const isAdmin = user?.role?.name === 'Admin';
  const isSeller = user?.role?.name === 'Seller';
  const canSell = isAdmin || isSeller;
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selling, setSelling] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productsApi.getById(id);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Gagal memuat data produk');
      navigate('/shop');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    const currentStock = product?.stock || 0;
    
    console.log('handleQuantityChange called:', { delta, quantity, currentStock, newQuantity });
    
    // Validasi untuk tombol Plus (+)
    if (delta > 0) {
      if (currentStock <= 0) {
        console.log('Stock habis! Showing toast...');
        toast.error('Tidak bisa menambah quantity! Stock produk habis (0)', { duration: 4000 });
        return;
      }
      if (quantity >= currentStock) {
        console.log('Quantity sudah maksimal! Showing toast...');
        toast.error(`Tidak bisa menambah quantity! Stock tersisa: ${currentStock} unit`, { duration: 4000 });
        return;
      }
    }
    
    if (newQuantity >= 1 && newQuantity <= currentStock) {
      console.log('Setting quantity to:', newQuantity);
      setQuantity(newQuantity);
    }
  };

  const handleSell = async () => {
    try {
      setSelling(true);
      await productsApi.sell(id, quantity);
      setShowSellModal(false);
      setShowSuccessModal(true);
      // Refresh product data to get updated stock
      await fetchProduct();
      setQuantity(1);
    } catch (error) {
      console.error('Error selling product:', error);
      // Show the error message from backend (stock validation)
      toast.error(error.response?.data?.message || 'Gagal melakukan penjualan');
    } finally {
      setSelling(false);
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
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
        </div>
      </DashboardLayout>
    );
  }

  if (!product) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
          <Package className="w-20 h-20 mb-4 text-slate-300" />
          <p className="text-xl font-medium">Produk tidak ditemukan</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
          {/* Back Button */}
          <button
            onClick={() => navigate('/shop')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali ke Toko</span>
          </button>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Product Image */}
              <div className="aspect-square lg:aspect-auto lg:h-full bg-slate-100 relative">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center min-h-96">
                    <ImageIcon className="w-24 h-24 text-slate-300" />
                  </div>
                )}
                
                {product.stock === 0 && (
                  <div className="absolute top-4 left-4">
                    <span className="px-4 py-2 bg-red-600 text-white font-semibold rounded-full">
                      Stok Habis
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-8 lg:p-10 flex flex-col">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-slate-900 mb-4">
                    {product.name}
                  </h1>

                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-3xl font-bold text-green-600">
                      {formatPrice(product.price)}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      product.stock > 10 
                        ? 'bg-green-100 text-green-700' 
                        : product.stock > 0 
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700'
                    }`}>
                      {product.stock > 0 ? `Stok: ${product.stock}` : 'Stok Habis'}
                    </span>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">Deskripsi</h3>
                    <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {product.description || 'Tidak ada deskripsi untuk produk ini.'}
                    </p>
                  </div>

                  {/* Info for User (no sell permission) */}
                  {!canSell && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <p className="text-slate-600 text-sm">
                        <span className="font-medium">Info:</span> Anda sedang melihat detail produk. 
                        Untuk melakukan pembelian, silakan hubungi Admin atau Seller.
                      </p>
                    </div>
                  )}
                </div>

                {/* Sell Section (Admin & Seller only) */}
                {canSell && product.stock > 0 && (
                  <div className="border-t border-slate-200 pt-6">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="text-slate-700 font-medium">Jumlah Jual:</span>
                      <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => handleQuantityChange(-1)}
                          disabled={quantity <= 1}
                          className="p-3 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="w-16 text-center font-semibold text-lg">
                          {quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(1)}
                          className="p-3 hover:bg-slate-50 transition-colors"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-6">
                      <span className="text-slate-600">Total Penjualan:</span>
                      <span className="text-2xl font-bold text-slate-900">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>

                    <button
                      onClick={() => setShowSellModal(true)}
                      className="w-full py-4 bg-blue-400 text-white rounded-xl hover:bg-blue-500 transition-colors font-semibold text-lg flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Jual Sekarang
                    </button>
                  </div>
                )}

                {/* Out of stock for Seller/Admin */}
                {canSell && product.stock === 0 && (
                  <div className="border-t border-slate-200 pt-6">
                    <div className="p-4 bg-red-50 rounded-xl border border-red-200 flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                      <p className="text-red-700">
                        Stok produk habis. Tidak dapat melakukan penjualan.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sell Confirmation Modal */}
      {showSellModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900">Konfirmasi Penjualan</h3>
              <button 
                onClick={() => setShowSellModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                <div className="w-16 h-16 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-slate-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 line-clamp-1">{product.name}</h4>
                  <p className="text-blue-400 font-medium">{formatPrice(product.price)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">Jumlah Dijual</span>
                <div className="flex items-center border border-slate-200 rounded-lg">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="p-2 hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="p-2 hover:bg-slate-50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">Stok Setelah Penjualan</span>
                <span className={`font-medium ${
                  product.stock - quantity <= 5 ? 'text-yellow-600' : 'text-slate-900'
                }`}>
                  {product.stock - quantity} unit
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-lg font-semibold text-slate-900">Total Penjualan</span>
                <span className="text-2xl font-bold text-blue-400">
                  {formatPrice(product.price * quantity)}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSellModal(false)}
                className="flex-1 px-4 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleSell}
                disabled={selling}
                className="flex-1 px-4 py-3 bg-blue-400 text-white rounded-xl hover:bg-blue-400 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {selling ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  'Konfirmasi Jual'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-8 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Penjualan Berhasil!</h3>
            <p className="text-slate-500 mb-6">
              Stok produk telah dikurangi. Transaksi telah tercatat.
            </p>
            <button
              onClick={() => {
                setShowSuccessModal(false);
              }}
              className="w-full px-4 py-3 bg-blue-400 text-white rounded-xl hover:bg-blue-400 transition-colors font-medium"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ProductDetailPage;
