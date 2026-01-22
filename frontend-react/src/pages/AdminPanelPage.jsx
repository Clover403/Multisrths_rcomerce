import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  Filter,
  ChevronDown,
  X,
  Loader2,
  Image as ImageIcon,
  ShoppingCart,
  Users,
  Minus,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { productsApi, usersApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

function AdminPanelPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role?.name === "Admin";
  const isSeller = user?.role?.name === "Seller";

  // Tab state (Products / Users)
  const [activeTab, setActiveTab] = useState("products");

  // Products state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    product: null,
  });
  const [addModal, setAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    imageUrl: "",
    price: "",
    stock: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // Sell Modal state
  const [sellModal, setSellModal] = useState({ show: false, product: null });
  const [sellQuantity, setSellQuantity] = useState(1);
  const [selling, setSelling] = useState(false);

  // Users state (Admin only)
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersSearch, setUsersSearch] = useState("");

  useEffect(() => {
    fetchProducts();
  }, [sort]);

  useEffect(() => {
    if (activeTab === "users" && isAdmin) {
      fetchUsers();
    }
  }, [activeTab, isAdmin]);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const response = await productsApi.getAll({ search, sort });
      setProducts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Gagal memuat produk");
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await usersApi.getAll();
      setUsers(response.data.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Gagal memuat data pengguna");
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleUsersSearch = (e) => {
    e.preventDefault();
    // Filter users client-side
  };

  const handleDelete = async () => {
    if (!deleteModal.product) return;

    try {
      await productsApi.delete(deleteModal.product.id);
      toast.success("Produk berhasil dihapus");
      setDeleteModal({ show: false, product: null });
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error(error.response?.data?.message || "Gagal menghapus produk");
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!newProduct.name || !newProduct.price) {
      toast.error("Nama dan harga produk harus diisi");
      return;
    }

    try {
      setSubmitting(true);
      await productsApi.create({
        name: newProduct.name,
        description: newProduct.description || null,
        imageUrl: newProduct.imageUrl || null,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock) || 0,
      });
      toast.success("Produk berhasil ditambahkan");
      setAddModal(false);
      setNewProduct({
        name: "",
        description: "",
        imageUrl: "",
        price: "",
        stock: "",
      });
      fetchProducts();
    } catch (error) {
      console.error("Error creating product:", error);
      toast.error(error.response?.data?.message || "Gagal menambahkan produk");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSell = async () => {
    if (!sellModal.product || sellQuantity < 1) return;

    // Validasi stock <= 0
    if (sellModal.product.stock <= 0) {
      toast.error("Tidak bisa menjual produk dengan stock nol", {
        duration: 5000,
      });
      return;
    }

    // Validasi quantity lebih besar dari stock
    if (sellQuantity > sellModal.product.stock) {
      toast.error(
        `Stock tidak cukup! Tersedia: ${sellModal.product.stock} unit`,
        { duration: 5000 },
      );
      return;
    }

    try {
      setSelling(true);
      await productsApi.sell(sellModal.product.id, sellQuantity);
      toast.success(
        `Berhasil menjual ${sellQuantity} unit ${sellModal.product.name}`,
      );
      setSellModal({ show: false, product: null });
      setSellQuantity(1);
      fetchProducts();
    } catch (error) {
      console.error("Error selling product:", error);
      // Show the error message from backend (stock validation)
      toast.error(error.response?.data?.message || "Gagal melakukan penjualan");
    } finally {
      setSelling(false);
    }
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

  // Filter users based on search
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(usersSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(usersSearch.toLowerCase()) ||
      u.role?.name?.toLowerCase().includes(usersSearch.toLowerCase()),
  );

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            {isAdmin ? "Admin Panel" : "Seller Panel"}
          </h1>
          <p className="text-slate-500 mt-1">
            {isAdmin
              ? "Kelola semua produk dan pengguna dalam sistem"
              : "Lihat produk dan lakukan penjualan"}
          </p>
        </div>

        {/* Tabs (Admin only has Users tab) */}
        {isAdmin && (
          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit mb-6">
            <button
              onClick={() => setActiveTab("products")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === "products"
                  ? "bg-white text-blue-400 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Package className="w-4 h-4" />
              Produk
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === "users"
                  ? "bg-white text-blue-400 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="w-4 h-4" />
              Pengguna
            </button>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <>
            {/* Search and Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <form onSubmit={handleSearch} className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari produk..."
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                    />
                  </div>
                </form>

                {/* Sort & Filter */}
                <div className="flex gap-3">
                  <div className="relative">
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <Filter className="w-4 h-4" />
                      <span className="hidden sm:inline">Filter</span>
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    {showFilters && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-10">
                        {sortOptions.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => {
                              setSort(option.value);
                              setShowFilters(false);
                            }}
                            className={`w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors ${
                              sort === option.value
                                ? "text-blue-400 bg-blue-50"
                                : "text-slate-700"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Product Button (Admin only) */}
                  {isAdmin && (
                    <button
                      onClick={() => setAddModal(true)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-400 text-white rounded-xl hover:bg-blue-500 transition-colors font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="hidden sm:inline">Tambah Produk</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {loadingProducts ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                </div>
              ) : products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <Package className="w-16 h-16 mb-4 text-slate-300" />
                  <p className="text-lg font-medium">Belum ada produk</p>
                  <p className="text-sm">
                    {isAdmin
                      ? "Tambahkan produk pertama"
                      : "Tidak ada produk tersedia"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Produk
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Harga
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Stok
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Tanggal
                        </th>
                        <th className="text-right py-4 px-6 font-semibold text-slate-600 text-sm">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((product) => (
                        <tr
                          key={product.id}
                          className="hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                                {product.imageUrl ? (
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5 text-slate-400" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-slate-900">
                                  {product.name}
                                </p>
                                <p className="text-sm text-slate-500 line-clamp-1">
                                  {product.description || "Tidak ada deskripsi"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-semibold text-slate-900">
                              {formatPrice(product.price)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              {/* Stock Badge */}
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                                  product.stock > 10
                                    ? "bg-green-50 text-green-700 border border-green-200"
                                    : product.stock > 0
                                      ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                                      : "bg-red-50 text-red-700 border border-red-200"
                                }`}
                              >
                                {/* Status Indicator Dot */}
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    product.stock > 10
                                      ? "bg-green-500"
                                      : product.stock > 0
                                        ? "bg-yellow-500"
                                        : "bg-red-500"
                                  }`}
                                />
                                <span className="font-semibold">
                                  {product.stock}
                                </span>
                                <span className="text-xs opacity-75">unit</span>
                              </span>
                              
                              {/* Status Label */}
                              {product.stock === 0 && (
                                <span className="text-xs text-red-600 font-medium">
                                  Habis
                                </span>
                              )}
                              {product.stock > 0 && product.stock <= 5 && (
                                <span className="text-xs text-yellow-600 font-medium">
                                  Hampir Habis
                                </span>
                              )}
                              {product.stock > 5 && product.stock <= 10 && (
                                <span className="text-xs text-yellow-600 font-medium">
                                  Terbatas
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-slate-500 text-sm">
                              {new Date(product.createdAt).toLocaleDateString(
                                "id-ID",
                              )}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-end gap-2">
                              {/* Sell Button (Admin & Seller) */}
                              <button
                                onClick={() => {
                                  setSellModal({ show: true, product });
                                  setSellQuantity(1);
                                }}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Jual"
                                disabled={product.stock === 0}
                              >
                                <ShoppingCart className="w-4 h-4" />
                              </button>

                              {/* Edit & Delete (Admin only) */}
                              {isAdmin && (
                                <>
                                  <button
                                    onClick={() =>
                                      navigate(`/admin/products/${product.id}`)
                                    }
                                    className="p-2 text-blue-400 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setDeleteModal({ show: true, product })
                                    }
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Users Tab (Admin only) */}
        {activeTab === "users" && isAdmin && (
          <>
            {/* User Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 mt-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <p className="text-slate-500 text-sm">Total Pengguna</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {users.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <p className="text-slate-500 text-sm">Total Seller</p>
                <p className="text-3xl font-bold text-blue-400 mt-1">
                  {users.filter((u) => u.role?.name === "Seller").length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <p className="text-slate-500 text-sm">Total User Biasa</p>
                <p className="text-3xl font-bold text-slate-600 mt-1">
                  {users.filter((u) => u.role?.name === "User").length}
                </p>
              </div>
            </div>
            {/* Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">
              <form onSubmit={handleUsersSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={usersSearch}
                    onChange={(e) => setUsersSearch(e.target.value)}
                    placeholder="Cari pengguna berdasarkan nama, email, atau role..."
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                  />
                </div>
              </form>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {loadingUsers ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <Users className="w-16 h-16 mb-4 text-slate-300" />
                  <p className="text-lg font-medium">
                    Tidak ada pengguna ditemukan
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          ID
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Nama
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Email
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Role
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">
                          Tanggal Daftar
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((usr) => (
                        <tr
                          key={usr.id}
                          className="hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="py-4 px-6">
                            <span className="text-slate-500 font-mono text-sm">
                              #{usr.id}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-medium text-slate-900">
                              {usr.name}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-slate-600">{usr.email}</span>
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${
                                usr.role?.name === "Admin"
                                  ? "bg-purple-100 text-purple-700"
                                  : usr.role?.name === "Seller"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {usr.role?.name || "User"}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-slate-500 text-sm">
                              {new Date(usr.createdAt).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add Product Modal (Admin only) */}
      {addModal && isAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">
                Tambah Produk Baru
              </h2>
              <button
                onClick={() => setAddModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                  placeholder="Masukkan nama produk"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all resize-none"
                  rows={3}
                  placeholder="Deskripsi produk"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  URL Gambar
                </label>
                <input
                  type="url"
                  value={newProduct.imageUrl}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, imageUrl: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Harga (Rp) *
                  </label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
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
                    value={newProduct.stock}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, stock: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAddModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-blue-400 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan Produk"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sell Product Modal */}
      {sellModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Jual Produk
              </h3>
              <p className="text-slate-500 mb-4">
                <span className="font-semibold text-slate-700">
                  {sellModal.product?.name}
                </span>
              </p>
              <p className="text-sm text-slate-500 mb-6">
                Stok tersedia:{" "}
                <span className="font-semibold text-slate-700">
                  {sellModal.product?.stock} unit
                </span>
              </p>

              {/* Quantity Selector */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <button
                  onClick={() => setSellQuantity(Math.max(1, sellQuantity - 1))}
                  className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={sellQuantity}
                  onChange={(e) => {
                    const inputValue = parseInt(e.target.value) || 1;
                    const currentStock = sellModal.product?.stock || 0;
                    
                    if (currentStock <= 0) {
                      toast.error('Stock produk habis! Tidak bisa menjual produk dengan stock 0', { duration: 4000 });
                      setSellQuantity(1);
                      return;
                    }
                    
                    if (inputValue > currentStock) {
                      toast.error(`Quantity melebihi stock! Stock tersedia: ${currentStock} unit`, { duration: 4000 });
                      setSellQuantity(currentStock);
                      return;
                    }
                    
                    setSellQuantity(Math.max(1, inputValue));
                  }}
                  className="w-20 text-center py-2 border border-slate-200 rounded-lg font-semibold"
                  min="1"
                  max={sellModal.product?.stock}
                />
                <button
                  onClick={() => {
                    const currentStock = sellModal.product?.stock || 0;
                    if (currentStock <= 0) {
                      toast.error('Tidak bisa menambah quantity! Stock produk habis (0)', { duration: 4000 });
                      return;
                    }
                    if (sellQuantity >= currentStock) {
                      toast.error(`Tidak bisa menambah quantity! Stock tersisa: ${currentStock} unit`, { duration: 4000 });
                      return;
                    }
                    setSellQuantity(Math.min(currentStock, sellQuantity + 1));
                  }}
                  className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Warning if quantity > stock */}
              {sellQuantity > (sellModal.product?.stock || 0) && (
                <p className="text-red-500 text-sm mb-4">
                  ⚠️ Jumlah melebihi stok yang tersedia!
                </p>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSellModal({ show: false, product: null });
                    setSellQuantity(1);
                  }}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={handleSell}
                  disabled={
                    selling || sellQuantity > (sellModal.product?.stock || 0)
                  }
                  className="flex-1 px-4 py-2.5 bg-blue-400 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {selling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    "Jual Sekarang"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin only) */}
      {deleteModal.show && isAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Hapus Produk?
              </h3>
              <p className="text-slate-500 mb-6">
                Apakah Anda yakin ingin menghapus{" "}
                <span className="font-semibold text-slate-700">
                  {deleteModal.product?.name}
                </span>
                ? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal({ show: false, product: null })}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminPanelPage;
