# Multiartha - Sistem Inventaris & Manajemen Pengguna

Aplikasi web untuk mencatat stok barang, memproses transaksi penjualan, dan mengatur hak akses pengguna.

## 🚀 Tech Stack

### Backend
- **Express.js 5.x** - REST API Framework
- **Prisma 7.x** - Database ORM dengan type-safe queries
- **PostgreSQL** - Database (Supabase compatible)
- **JWT** - Authentication dengan token
- **bcryptjs** - Password hashing

### Frontend - Next.js (Advanced)
- **Next.js 16** - React Framework dengan SSR
- **Tailwind CSS** - Styling
- **Zustand** - State Management
- **Axios** - HTTP Client
- **React Hot Toast** - Notifications

### Frontend - React (Junior Friendly) ⭐ NEW
- **React 19 + Vite** - Lightweight dan cepat
- **Tailwind CSS** - Styling dengan utility classes
- **React Router DOM** - Client-side routing
- **Context API** - State management sederhana
- **Axios** - HTTP Client dengan interceptors
- **React Hot Toast** - Notifications

## 📁 Project Structure

```
Multiartha/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── prisma.config.ts    # Prisma config
│   │   └── seed.js             # Seed data
│   └── src/
│       ├── config/
│       │   └── db.js           # Prisma client
│       ├── controllers/        # Class-based controllers
│       │   ├── AuthController.js
│       │   ├── ProductController.js
│       │   └── UserController.js
│       ├── middleware/
│       │   └── auth.js         # JWT & RBAC middleware
│       ├── routes/             # API routes
│       └── index.js            # Express app entry
│
├── frontend/                   # Next.js Frontend (Advanced)
│   └── src/
│       ├── app/                # App Router pages
│       ├── components/         # React components
│       └── lib/                # Utils, API, Auth
│
├── frontend-react/             # React Frontend (Junior Friendly) ⭐
│   └── src/
│       ├── components/         # Reusable components
│       │   ├── DashboardLayout.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx # Auth state management
│       ├── pages/              # Page components
│       │   ├── LoginPage.jsx
│       │   ├── InventoryPage.jsx
│       │   └── UsersPage.jsx
│       ├── services/
│       │   └── api.js          # Axios HTTP client
│       ├── App.jsx             # Main router
│       └── main.jsx            # Entry point
│
├── PENJELASAN.md               # Detailed code explanation (ID) ⭐
└── README.md                   # This file
```

## 🗄️ Database Schema

### Tables & Relations
- **roles**: id, name (Admin, Seller, Pelanggan)
- **users**: id, name, email, password, role_id → roles.id (FK)
- **products**: id, name, price, stock, created_at
- **transactions**: id, product_id → products.id, user_id → users.id, quantity, total

## 🔐 Role-Based Access Control (RBAC)

| Feature | Admin | Seller | Pelanggan |
|---------|-------|--------|-----------|
| Lihat Produk | ✅ | ✅ | ✅ |
| Tambah Produk | ✅ | ❌ | ❌ |
| Jual Produk | ✅ | ✅ | ❌ |
| Manajemen User | ✅ | ❌ | ❌ |
| Ubah Role User | ✅ | ❌ | ❌ |

## 📡 API Endpoints

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout (authenticated)
- `GET /api/auth/me` - Get current user (authenticated)
- `POST /api/auth/register` - Register new user

### Products
- `GET /api/products` - Get all products (authenticated)
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)
- `POST /api/products/:id/sell` - Sell product (Admin & Seller)

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/roles` - Get all roles (Admin only)
- `PUT /api/users/:id/change-role` - Change user role (Admin only)

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Supabase account)

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database URL and JWT secret

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Seed the database
npm run db:seed

# Start the server
npm run dev
```

### Frontend Setup (Next.js - Advanced)

```bash
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit if needed (default: http://localhost:5000/api)

# Start development server
npm run dev
```

### Frontend Setup (React - Junior Friendly) ⭐ RECOMMENDED

```bash
cd frontend-react

# Install dependencies
npm install

# Setup environment variables
# File .env sudah ada dengan default config

# Start development server
npm run dev
```

Frontend React akan berjalan di `http://localhost:5173`

## 🔑 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Seller | seller | seller123 |
| Viewer | viewer | viewer123 |

> **Note**: Pastikan untuk menjalankan `npm run db:seed` di backend untuk membuat user demo

## 📝 Business Logic

### Stock Validation
- Stock cannot become negative
- System rejects sale if quantity > available stock
- Frontend shows error toast when stock is insufficient

### Role Validation
- Users can only be changed to valid roles (Admin/Seller/Pelanggan)
- Users cannot change their own role
- Users cannot delete their own account

## 🎨 Color Palette

Based on the design reference:
- Primary Dark: `#06141B`
- Primary: `#11212D`
- Secondary: `#253745`
- Muted: `#4A5C6A`
- Light: `#9BA8AB`
- Lighter: `#CCD0CF`
- Background: `#FFFFFF`

## 📦 NPM Scripts

### Backend
```bash
npm run start      # Start production server
npm run dev        # Start development server
npm run db:migrate # Run migrations
npm run db:push    # Push schema to database
npm run db:seed    # Seed database
npm run db:studio  # Open Prisma Studio
```

### Frontend (Next.js)
```bash
npm run dev        # Start development server (port 3000)
npm run build      # Build for production
npm run start      # Start production server
```

### Frontend React ⭐
```bash
npm run dev        # Start development server (port 5173)
npm run build      # Build for production
npm run preview    # Preview production build
```

## 📚 Dokumentasi Tambahan

- **[PENJELASAN.md](./PENJELASAN.md)** - Penjelasan detail setiap file dan fungsi code (Bahasa Indonesia)

## 🏃 Quick Start

```bash
# Terminal 1: Backend
cd backend
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev

# Terminal 2: Frontend React
cd frontend-react
npm install
npm run dev
```

Buka browser ke `http://localhost:5173` dan login dengan `admin / admin123`

## 📄 License

ISC
# Multisrths_rcomerce
