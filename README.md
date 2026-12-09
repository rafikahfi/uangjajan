# UangJajan

**UangJajan** adalah aplikasi web pengelola keuangan pribadi yang membantu pengguna mencatat pemasukan dan pengeluaran, mengelola target tabungan, serta memantau kondisi keuangan melalui dashboard dan laporan keuangan.

Dibangun menggunakan React, Vite, Tailwind CSS, dan Supabase, UangJajan dirancang dengan antarmuka yang responsif, intuitif, serta mendukung penggunaan pada perangkat desktop maupun mobile.

**Live Demo:** https://uangjajan-rky.vercel.app/

## Tech Stack

- **React** — Membangun antarmuka pengguna berbasis komponen.
- **Vite** — Build tool dan development server.
- **Tailwind CSS** — Styling antarmuka menggunakan utility classes dan custom theme.
- **Supabase** — Backend service untuk autentikasi, database PostgreSQL, dan penyimpanan data aplikasi.
- **Supabase Auth** — Mengelola autentikasi pengguna melalui Guest dan Google.
- **Lucide React** — Menyediakan ikon antarmuka.
- **vite-plugin-pwa** — Mengimplementasikan Progressive Web App (PWA) agar aplikasi dapat diinstal pada perangkat pengguna.

## Fitur Utama

### 1. Beranda (`HomePage`)

- Ringkasan total saldo, pemasukan, dan pengeluaran.
- Persentase pengeluaran terhadap total pemasukan dalam periode keuangan.
- Daftar aktivitas transaksi terbaru.
- Ringkasan progres target tabungan.
- Fitur menyembunyikan dan menampilkan nominal saldo.
- Toggle tema Light Mode dan Dark Mode.

### 2. Transaksi (`TransactionPage`)

- Menambahkan, mengedit, dan menghapus transaksi.
- Mencatat transaksi pemasukan dan pengeluaran.
- Ringkasan transaksi berdasarkan periode.
- Filter riwayat transaksi berdasarkan bulan, minggu, dan hari.
- Pengelompokan riwayat transaksi berdasarkan tanggal.

### 3. Target Tabungan (`TargetPage`)

- Membuat, mengedit, dan menghapus target tabungan.
- Menambahkan tabungan ke target yang dipilih.
- Mencatat tabungan awal sebagai transaksi yang terhubung dengan target.
- Memantau progres dan sisa nominal setiap target.
- Status otomatis ketika target tabungan berhasil terpenuhi.

### 4. Laporan Keuangan (`ReportPage`)

- Rincian pengeluaran berdasarkan kategori.
- Analisis alokasi keuangan menggunakan aturan 50/30/20.
- Smart Summary untuk memberikan gambaran kondisi keuangan.
- Perhitungan laporan berdasarkan periode keuangan pengguna.

### 5. Notifikasi

- Notifikasi ketika target tabungan berhasil terpenuhi.
- Peringatan ketika pengeluaran kebutuhan atau keinginan mendekati batas anggaran.
- Peringatan ketika pengeluaran harian tidak biasa.
- Pengingat ketika pengguna belum melakukan aktivitas menabung selama beberapa hari.
- Fitur menandai notifikasi sebagai sudah dibaca.

### 6. Profil dan Pengaturan (`ProfilePage`)

- Mengatur informasi profil pengguna.
- Mengelola foto profil.
- Mengatur tanggal mulai periode keuangan.
- Mendukung periode keuangan berdasarkan tanggal gajian yang dapat disesuaikan.
- Mengatur preferensi tampilan aplikasi.
- Mengelola status dan tindakan akun.

### 7. Autentikasi

- Login menggunakan akun Google.
- Login sebagai Guest tanpa perlu membuat akun terlebih dahulu.
- Menghubungkan akun Guest dengan akun Google.
- Logout dan penghapusan akun.

### 8. Progressive Web App (PWA)

- Dapat diinstal pada perangkat desktop maupun mobile.
- Mendukung tampilan standalone seperti aplikasi native.
- Service Worker untuk menyimpan dan menyediakan application shell agar halaman utama dapat dimuat secara offline.
- Pembaruan aplikasi secara otomatis melalui mekanisme PWA.

**Catatan:** Fitur yang membutuhkan autentikasi, database, dan komunikasi dengan Supabase tetap memerlukan koneksi internet.

## Penyimpanan Data dan Backend

UangJajan menggunakan **Supabase** sebagai backend service dengan PostgreSQL sebagai database utama.

Supabase digunakan untuk:

- Menyimpan data profil pengguna.
- Menyimpan transaksi pemasukan dan pengeluaran.
- Menyimpan target dan riwayat tabungan.
- Mengelola pengaturan keuangan dan data aplikasi.
- Mengelola autentikasi pengguna.
- Menyimpan foto profil melalui Supabase Storage.

Aplikasi menggunakan Supabase Auth untuk mengelola session dan identitas pengguna. Beberapa preferensi lokal juga dapat disimpan menggunakan LocalStorage pada browser.

## Menjalankan Project Secara Lokal

### 1. Clone Repository

```bash
git clone https://github.com/rafikahfi/uangjajan.git
```

### 2. Masuk ke Folder Project

```bash
cd uangjajan
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Konfigurasi Environment Variables

Buat file `.env` pada root project dan tambahkan konfigurasi berikut:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Sesuaikan nilainya dengan konfigurasi project Supabase milikmu.

### 5. Jalankan Development Server

```bash
npm run dev
```

Aplikasi dapat diakses melalui alamat lokal yang ditampilkan oleh Vite, biasanya `http://localhost:5173`.

## Build untuk Production

Untuk membuat production build, jalankan:

```bash
npm run build
```

Untuk melihat hasil build secara lokal:

```bash
npm run preview
```

## Deployment

Aplikasi UangJajan di-deploy menggunakan **Vercel** dan terhubung dengan repository GitHub untuk mendukung deployment berdasarkan perubahan pada branch utama.

---

Dibuat sebagai project pengembangan aplikasi pengelola keuangan pribadi menggunakan React dan Supabase. © rafikahfi 2026.
