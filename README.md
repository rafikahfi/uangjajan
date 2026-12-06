# UangJajan

UangJajan adalah aplikasi web pencatat dan pengelola keuangan pribadi yang dibangun menggunakan **React**, **Vite**, dan **Tailwind CSS**. Aplikasi ini membantu pengguna mencatat pemasukan dan pengeluaran, mengelola target tabungan, serta memantau kondisi keuangan melalui dashboard dan laporan keuangan.

## Tech Stack

- **React** — Membangun antarmuka pengguna berbasis komponen.
- **Vite** — Build tool dan development server dengan Hot Module Replacement (HMR).
- **Tailwind CSS** — Styling antarmuka menggunakan utility classes dan custom theme.
- **Lucide React** — Menyediakan ikon antarmuka (`lucide-react`).
- **LocalStorage** — Menyimpan data transaksi, target tabungan, preferensi tema, dan pengaturan aplikasi di browser.

## Fitur Saat Ini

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
- Mencatat tabungan awal sebagai transaksi terkait target.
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

- Mengatur tanggal mulai periode keuangan.
- Mendukung periode keuangan berdasarkan tanggal gajian yang dapat disesuaikan.

### 7. Navigasi dan Tampilan

- Navigasi responsif untuk desktop dan perangkat mobile.
- Sticky navigation header pada desktop.
- Floating bottom navigation pada perangkat mobile.
- Dukungan Light Mode dan Dark Mode.
- Preferensi tema tersimpan di LocalStorage.

## Penyimpanan Data

Saat ini, aplikasi menggunakan **LocalStorage** untuk menyimpan data secara lokal di browser. Integrasi backend dan database direncanakan untuk pengembangan selanjutnya.
