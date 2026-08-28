# E-Commerce-Nexora

Platform E-Commerce modern fullstack yang dibangun dengan **React 19**, **TypeScript**, **Vite**, dan **Three.js** untuk Frontend, serta **Node.js**, **Express**, **TypeScript**, **Sequelize (MySQL)**, dan **Redis/BullMQ** untuk Backend.

---

## 🛠️ Teknologi & Stack

### **Frontend**
- **Framework & Core**: React 19, Vite, TypeScript
- **Styling & Animation**: CSS Vanilla, Framer Motion, Lucide React Icons
- **3D Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **HTTP Client**: Axios
- **Linting**: Oxlint

### **Backend**
- **Runtime & Framework**: Node.js, Express.js (TypeScript)
- **Database & ORM**: MySQL2, Sequelize ORM
- **Authentication & Security**: JSON Web Token (JWT), Bcrypt, Helmet, Express Rate Limit
- **Queue & Caching**: Redis (`ioredis`), BullMQ
- **Payment Gateway**: Midtrans Client
- **Services**: Nodemailer (Email Notification), PDFKit (Invoice Generator), Multer (File Uploads)

---

## 📁 Struktur Direktori

```text
E-Commerce/
├── backend/            # Express RESTful API Server & Database
│   ├── src/            # Source code Backend (Controllers, Models, Routes, Services)
│   ├── .env.example    # Template konfigurasi environment backend
│   └── package.json
├── frontend/           # React SPA Single Page Application
│   ├── src/            # Source code Frontend (Components, Pages, 3D Assets, Hooks)
│   └── package.json
├── docs/               # Dokumentasi Proyek & PRD Blueprint
├── .gitignore          # Konfigurasi Git ignore root
└── README.md           # Dokumen utama proyek
```

---

## 🚀 Panduan Memulai (Getting Started)

### **Prasyarat System**
- **Node.js**: v18.x atau lebih baru
- **MySQL Database**: Berjalan di port default `3306`
- **Redis Server**: Berjalan di port default `6379` (untuk background job & queue)

---

### 1. Setup Backend

1. Masuk ke folder backend:
   ```bash
   cd backend
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Salin file environment & sesuaikan parameternya:
   ```bash
   cp .env.example .env
   ```
4. Jalankan Migrasi Database & Seeder (opsional):
   ```bash
   npm run migrate
   npm run seed
   ```
5. Jalankan server backend dalam mode pengembangan:
   ```bash
   npm run dev
   ```

Backend akan berjalan pada port yang dikonfigurasi di file `.env` (default: `http://localhost:5000` atau sesuai setting).

---

### 2. Setup Frontend

1. Masuk ke folder frontend:
   ```bash
   cd frontend
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan aplikasi frontend dalam mode pengembangan:
   ```bash
   npm run dev
   ```

Aplikasi frontend akan dapat diakses melalui browser (default: `http://localhost:5173`).

---

## 📜 Skrip yang Tersedia

### **Backend Scripts**
- `npm run dev` : Menjalankan server backend dengan nodemon & ts-node watcher.
- `npm run build` : Mengompilasi TypeScript ke JavaScript (folder `dist`).
- `npm run start` : Menjalankan server hasil build (`dist/app.js`).
- `npm run migrate` : Menjalankan migrasi struktur database.
- `npm run seed` : Menambahkan data awal (seeder) ke database.
- `npm run test` : Menjalankan unit & integration test dengan Jest.

### **Frontend Scripts**
- `npm run dev` : Menjalankan dev server Vite.
- `npm run build` : Mengompilasi & mem-build aplikasi untuk produksi.
- `npm run lint` : Menjalankan oxlint untuk memeriksa kualitas kode.
- `npm run preview` : Meninjau hasil build produksi secara lokal.

---

## 📝 Lisensi
Proyek ini dibuat untuk keperluan pengembang.
