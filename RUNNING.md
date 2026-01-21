# 🚀 Panduan Menjalankan Aplikasi Multiartha

## Prasyarat

Pastikan sudah terinstall:
- **Node.js** v18 atau lebih baru
- **npm** atau **yarn**
- **PostgreSQL** (atau gunakan Supabase - sudah dikonfigurasi)

## 📦 Instalasi

### 1. Backend Setup

```bash
# Masuk ke folder backend
cd backend

# Install dependencies
npm install

# Setup database (push schema & seed data)
npx prisma db push
npx prisma db seed
```

Output yang benar:
```
✅ Created 3 roles: Admin, Seller, User
✅ Created admin user: admin@multiartha.com
✅ Created seller user: seller@multiartha.com
✅ Created user: user@multiartha.com
✅ Created 8 sample products

📋 Login credentials:
   Admin: admin@multiartha.com / admin123
   Seller: seller@multiartha.com / seller123
   User: user@multiartha.com / user123
```

### 2. Frontend Setup

```bash
# Masuk ke folder frontend
cd frontend-react

# Install dependencies
npm install
```

## 🏃‍♂️ Menjalankan Aplikasi

### **Terminal 1: Jalankan Backend**

```bash
cd backend
npm run dev
```

Output:
```
🚀 Server running on port 5000
📍 Environment: development
🔗 API URL: http://localhost:5000/api
```

### **Terminal 2: Jalankan Frontend**

```bash
cd frontend-react
npm run dev
```

Output:
```
  VITE v7.3.1  ready in 503 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## 🌐 Akses Aplikasi

Buka browser dan akses: **http://localhost:5173**

## 👥 Akun Demo

| Role | Email | Password | Akses |
|------|-------|----------|-------|
| **Admin** | admin@multiartha.com | admin123 | Full access (CRUD produk, sell, lihat users) |
| **Seller** | seller@multiartha.com | seller123 | Lihat produk + Jual produk |
| **User** | user@multiartha.com | user123 | Hanya lihat produk (view only) |

## 📱 Fitur Berdasarkan Role

### Admin
- ✅ Dashboard lengkap di `/admin/panel`
- ✅ **Tab Produk**: Tabel produk dengan tombol CRUD + Sell
- ✅ **Tab Pengguna**: Lihat semua user
- ✅ Tambah produk baru
- ✅ Edit produk (klik Edit)
- ✅ Hapus produk
- ✅ Jual produk
- ✅ Shop page untuk lihat katalog

### Seller
- ✅ Dashboard di `/admin/panel`
- ✅ **Tab Produk**: Tabel produk dengan tombol Sell saja
- ❌ Tidak ada tombol Tambah/Edit/Hapus
- ❌ Tidak ada Tab Pengguna
- ✅ Jual produk
- ✅ Shop page untuk lihat katalog

### User (Pelanggan)
- ✅ Shop page di `/shop` - lihat katalog
- ✅ Product detail - lihat detail produk
- ❌ Tidak ada tombol sell/buy
- ❌ Tidak ada akses ke Admin Panel
- ℹ️ Informasi: "Untuk melakukan pembelian, hubungi Admin atau Seller"

## 🧪 Testing API

Backend sudah dilengkapi script untuk test semua endpoint:

```bash
cd backend
chmod +x test-api.sh
./test-api.sh
```

Script akan test:
- ✅ Register & Login
- ✅ Products CRUD
- ✅ Sell product dengan validasi stok
- ✅ Users management
- ✅ Permission tests (Admin vs Seller vs User)

## 🔍 Cek Database

Untuk melihat data di database:

```bash
cd backend
npx prisma studio
```

Browser akan terbuka di **http://localhost:5555** dengan Prisma Studio GUI.

## 🛠️ Troubleshooting

### 1. Network Error di Frontend

**Gejala**: Error "Network Error" atau "ERR_NETWORK"

**Solusi**:
```bash
# Pastikan backend running
cd backend
npm run dev

# Cek apakah port 5000 aktif
curl http://localhost:5000/api/products
```

### 2. Database Connection Error

**Gejala**: "Can't reach database server"

**Solusi**:
- Cek `.env` di folder backend
- Pastikan `DATABASE_URL` benar
- Test koneksi: `npx prisma db pull`

### 3. Login Gagal dengan "Email atau password salah"

**Solusi**: Reset database dengan seed
```bash
cd backend
npx prisma db seed
```

### 4. Frontend tidak bisa hit backend (CORS Error)

**Solusi**: Cek file `backend/src/app.js`, pastikan ada:
```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
```

### 5. Port sudah digunakan

**Backend (5000)**:
```bash
lsof -ti:5000 | xargs kill -9
```

**Frontend (5173)**:
```bash
lsof -ti:5173 | xargs kill -9
```

## 📂 Struktur Project

```
Multiartha/
├── backend/                 # Express.js API
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Seed data
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── middleware/      # JWT & RBAC
│   │   ├── routes/          # API endpoints
│   │   └── app.js           # Entry point
│   └── test-api.sh          # API testing script
│
├── frontend-react/          # React + Vite
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Pages
│   │   ├── services/        # API client
│   │   └── context/         # Auth context
│   └── .env                 # Frontend config
│
├── PENJELASAN.md            # Dokumentasi teknis lengkap
└── README.md                # File ini
```

## 🔐 Keamanan

- Password di-hash dengan **bcrypt** (10 rounds)
- JWT token dengan expiry **24 jam**
- RBAC (Role-Based Access Control) di setiap endpoint
- Protected routes di frontend
- CORS configuration

## 📚 Dokumentasi Lengkap

Untuk penjelasan teknis detail tentang:
- Arsitektur aplikasi
- Cara kerja RBAC
- Alur data
- Code explanation

Baca: **[PENJELASAN.md](./PENJELASAN.md)**

## ✅ Checklist Fitur

- [x] Authentication (Login/Register)
- [x] RBAC (Admin, Seller, User)
- [x] Products CRUD (Admin only)
- [x] Sell product (Admin & Seller)
- [x] Stock validation (tidak bisa jual > stok)
- [x] Users management (Admin only)
- [x] Role-based UI (tampilan berbeda per role)
- [x] Toast notifications
- [x] Responsive design (mobile-friendly)
- [x] Modern UI dengan Tailwind CSS v4
- [x] API testing script

## 📞 Support

Jika ada masalah:
1. Cek troubleshooting di atas
2. Baca [PENJELASAN.md](./PENJELASAN.md)
3. Jalankan `./test-api.sh` untuk test backend
4. Cek console browser (F12) untuk error frontend

---

**Selamat menggunakan Aplikasi Multiartha! 🎉**
