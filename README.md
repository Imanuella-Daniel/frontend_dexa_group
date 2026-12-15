# Frontend — Sistem Absensi WFH & Monitoring Karyawan

Antarmuka web berbasis **React + TypeScript** untuk pencatatan kehadiran _Work From Home_ (WFH) karyawan dengan bukti foto serta dashboard monitoring dan pengelolaan data master karyawan oleh Admin HRD.

- **Repository Backend:** https://github.com/Imanuella-Daniel/test_dexa_group

## Tech Stack

- **Framework & Bahasa:** React, TypeScript, Vite
- **Styling & Ikon:** Tailwind CSS, Lucide React
- **Routing & HTTP Client:** React Router DOM, Axios (dengan _interceptor_ JWT & penanganan otomatis status `401` / `429`)

---

## Fitur Utama

- **Autentikasi & Proteksi Rute:**
  - Halaman login dengan fitur _show/hide password_, validasi _rate limit_, dan tombol isi cepat akun pengujian.
  - Penyimpanan token JWT di `localStorage` serta pembatasan akses halaman berdasarkan peran (`ADMIN_HRD` vs `KARYAWAN`).
- **Dashboard Karyawan (`/karyawan/absensi`):**
  - _Clock-In_ WFH dengan unggah dan validasi bukti foto (JPG/JPEG/PNG, maksimal 5 MB).
  - _Clock-Out_ harian dan tabel riwayat kehadiran pribadi dengan status (`TEPAT_WAKTU` / `TERLAMBAT`).
- **Monitoring Absensi HRD (`/admin/monitoring`):**
  - Tampilan _view-only_ seluruh data kehadiran WFH karyawan.
  - Filter berdasarkan tanggal dan departemen serta modal pratinjau bukti foto WFH.
- **Manajemen Master Karyawan (`/admin/karyawan`):**
  - Tambah, ubah, dan nonaktifkan akun karyawan (_soft-delete_) dengan penomoran NIP otomatis dari backend.

---

## Langkah Instalasi & Menjalankan Aplikasi

### Prasyarat

- Node.js `v20.19+` atau `v22.12+`
- Server backend dari repositori [`test_dexa_group`](https://github.com/Imanuella-Daniel/test_dexa_group) sudah berjalan di **`http://localhost:3001`**

### Menjalankan Secara Lokal

```bash
git clone [https://github.com/Imanuella-Daniel/frontend_dexa_group.git]
cd frontend_dexa_group
npm install
npm run dev
```

Aplikasi web dapat diakses melalui **`http://localhost:5173`**.

---

## Akun Demo Pengujian

| Peran         | Email                | Password      | Hak Akses                                                                     |
| :------------ | :------------------- | :------------ | :---------------------------------------------------------------------------- |
| **Admin HRD** | `hrd@dexagroup.com`  | `password123` | Monitoring absensi WFH (view-only, filter, lihat foto) & CRUD master karyawan |
| **Karyawan**  | `budi@dexagroup.com` | `password123` | Clock-In (unggah foto WFH), Clock-Out, & melihat riwayat absensi pribadi      |
