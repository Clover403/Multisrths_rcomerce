import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { productsApi } from "../services/api";

// Banner data
const banners = [
  {
    id: 1,
    image: `/Gemini_Generated_Image_bdmgrxbdmgrxbdmg.png`,
    title: "Promo Spesial",
    subtitle: "Diskon hingga 50% untuk semua produk",
  },
  {
    id: 2,
    image: `/88375291-8f77-430a-a688-e82d75f60a91.png`,
    title: "Product Premium Impianmu",
    subtitle: "Dapatkan product impianmu",
  },
  {
    id: 3,
    image: `/Gemini_Generated_Image_ubrbbvubrbbvubrb.png`,
    title: "Barang Berkualitas Tinggi",
    subtitle: "Dapatkan produk terbaik dengan kualitas tinggi",
  },
];

function ShopPage() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [showFilters, setShowFilters] = useState(false);
  const [currentBanner, setCurrentBanner] = useState(0);

  // Auto slide banners
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [sort]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsApi.getAll({ search, sort });
      setProducts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const sortOptions = [
    { value: "date_desc", label: "Terbaru" },
    { value: "date_asc", label: "Terlama" },
    { value: "name_asc", label: "Nama A-Z" },
    { value: "name_desc", label: "Nama Z-A" },
    { value: "price_asc", label: "Harga Terendah" },
    { value: "price_desc", label: "Harga Tertinggi" },
  ];

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        {/* Banner Section */}
        <div className="relative h-64 md:h-80 lg:h-124 overflow-hidden">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-transform duration-700 ease-in-out ${
                index === currentBanner
                  ? "translate-x-0"
                  : index < currentBanner
                    ? "-translate-x-full"
                    : "translate-x-full"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/60 to-slate-900/10 z-10" />
              <img
                src={banner.image}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 z-20 flex items-center">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
                  <h2
                    className="text-3xl md:text-4xl lg:text-5xl font-sans font-extrabold text-white mb-3 ml-10 text-balance whitespace-pre-line max-w-xl"
                  >
                    {banner.title}
                  </h2>
                  <p className="text-lg md:text-xl text-white/80 max-w-xl text-balance whitespace-pre-line ml-10 max-w-xl">
                    {banner.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Banner Navigation */}
          <button
            onClick={prevBanner}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-sm transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={nextBanner}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-sm transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          {/* Banner Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBanner(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentBanner
                    ? "w-8 bg-white"
                    : "bg-white/50 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          {/* Search and Filter */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8">
            <div className="flex flex-col sm:flex-row gap-4">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari produk..."
                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                  />
                </div>
              </form>

              <div className="relative">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-5 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors w-full sm:w-auto justify-center"
                >
                  <Filter className="w-4 h-4" />
                  <span>Filter</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showFilters && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20">
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setSort(option.value);
                          setShowFilters(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors ${
                          sort === option.value
                            ? "text-blue-400 bg-blue-50 font-medium"
                            : "text-slate-700"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Package className="w-20 h-20 mb-4 text-slate-300" />
              <p className="text-xl font-medium">Produk tidak ditemukan</p>
              <p className="text-sm mt-1">
                Coba kata kunci lain atau hapus filter
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/shop/products/${product.id}`)}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer group"
                >
                  {/* Product Image */}
                  <div className="aspect-square bg-slate-100 relative overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-16 h-16 text-slate-300" />
                      </div>
                    )}

                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                        <span className="text-white font-semibold px-4 py-2 bg-red-600 rounded-full">
                          Stok Habis
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 truncate mb-2 group-hover:text-blue-400 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-2xl font-bold text-blue-400 mb-3">
                      {formatPrice(product.price)}
                    </p>

                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm ${product.stock > 0 ? "text-slate-500" : "text-red-500"}`}
                      >
                        {product.stock > 0
                          ? `Stok: ${product.stock}`
                          : "Stok Habis"}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/shop/products/${product.id}`);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-colors bg-blue-400 text-white hover:bg-blue-700"
                      >
                        <Eye className="w-4 h-4" />
                        Lihat
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ShopPage;
