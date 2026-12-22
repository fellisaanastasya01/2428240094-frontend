# Peternakan 2428240094 — Frontend PAW II

Frontend React + Vite untuk Kuis 2, Kuis 3, dan Tugas 4 Praktikum Pemrograman Web (PAW) II.

- Nama: Fellisa Anastasya
- NPM: 2428240094
- Kelas: SI5B
- Topik: 26 Peternakan

Frontend ini memakai API backend Peternakan dengan autentikasi JWT Bearer dan role `user`/`admin`. Kode sumber backend ada di repo `uts_paw2_2428240094` (lokal: `D:/uts_paw2_2428240094`).

- Frontend produksi: https://2428240094-frontend.vercel.app
- Backend produksi: https://backend-2428240094.vercel.app

## Teknologi

- React 19 + Vite
- React Router
- Axios
- CSS polos (tanpa UI library)
- `node:test` untuk unit test validasi

## Menjalankan aplikasi

### 1. Backend

Backend produksi ada di `https://backend-2428240094.vercel.app`. Untuk pengembangan lokal, frontend memakai backend lokal di `http://localhost:3001` melalui proxy Vite — pastikan backend sudah dijalankan sebelum login.

Jalankan backend dari folder `uts_paw2_2428240094` (mis. `D:/uts_paw2_2428240094`):

```bash
npm install
# salin .env.example menjadi .env lalu isi bila perlu
npm run seed
npm start
```

Pastikan MongoDB tersedia (service MongoDB berjalan di `127.0.0.1:27017`) dan backend berjalan di `http://localhost:3001`. Seed membuat 3 ras, 5 ternak, dan 2 akun demo. Bila MongoDB tidak tersedia, backend otomatis beralih ke local store (file JSON).

### 2. Jalankan frontend

Dari folder ini:

```bash
npm install
cp .env.example .env
npm run dev
```

Di PowerShell, penyalinan env dapat memakai `Copy-Item .env.example .env`. Buka URL yang ditampilkan Vite (default `http://localhost:5173`).

Isi `.env.example`:

| Variabel | Nilai default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base URL Axios; `/api` diteruskan proxy Vite ke backend |
| `VITE_PROXY_TARGET` | `http://localhost:3001` | Target proxy pengembangan Vite ke backend lokal |
| `VITE_API_KEY` | kosong | Opsional; isi bila backend mengaktifkan `API_KEY` |

File `.env`, `node_modules`, dan `dist` diabaikan git.

## Deploy ke Vercel

Kedua aplikasi sudah ter-deploy dan saling terhubung:

| Aplikasi | URL |
|---|---|
| Frontend | https://2428240094-frontend.vercel.app |
| Backend | https://backend-2428240094.vercel.app |

`vercel.json` di folder ini mengatur dua rewrite:

1. `/api/` dan `/api/:path*` diteruskan ke `https://backend-2428240094.vercel.app/...`, sehingga di produksi Axios tetap memakai `VITE_API_BASE_URL=/api` (same-origin, tanpa perlu CORS).
2. `/(.*)` ke `/index.html` (fallback SPA), supaya rute seperti `/login` dan `/ternak/:id` tetap terbuka saat reload atau dibuka langsung.

Jika URL backend berubah, ganti tujuan rewrite `/api/` dan `/api/:path*` di `vercel.json` lalu deploy ulang. Alternatifnya, isi `VITE_API_BASE_URL` dengan URL absolut backend saat build (backend sudah mengizinkan CORS).

```bash
vercel deploy --prod
```

Backend di-deploy terpisah dari repo `uts_paw2_2428240094` (lihat README repo tersebut).

## Akun demo

| Role | Email | Password | Akses |
|---|---|---|---|
| admin | `admin@peternakan.test` | `admin123` | CRUD penuh, termasuk hapus ternak |
| user | `user@peternakan.test` | `user123` | Lihat, tambah, ubah ternak; tidak dapat menghapus |

Role admin hanya dibuat lewat seed. Registrasi publik selalu membuat role `user`; backend menolak upaya menghapus oleh non-admin dengan status `403`.

## Rute aplikasi

| Rute | Halaman | Proteksi |
|---|---|---|
| `/login` | Login | Publik; dialihkan ke `/ternak` bila sudah login |
| `/register` | Registrasi dengan alamat bersarang | Publik; dialihkan ke `/ternak` bila sudah login |
| `/` | Dialihkan ke `/ternak` | Wajib login |
| `/ternak` | Daftar ternak, filter status, urutkan, hapus (admin) | Wajib login |
| `/ternak/baru` | Form tambah ternak | Wajib login |
| `/ternak/:id` | Detail ternak | Wajib login |
| `/ternak/:id/ubah` | Form ubah ternak | Wajib login |
| `*` | Halaman 404 | Publik |

Form login dan registrasi memakai validasi inline berbahasa Indonesia. Form registrasi memvalidasi field bersarang `alamat.jalan`, `alamat.kota`, dan `alamat.kodePos`. Form ternak memvalidasi field bersarang `kandang.kode` dan `kandang.lokasi`, serta `beratKG` minimal 1.

## Autentikasi dan token

- Token JWT disimpan di `localStorage` dengan key `paw2_token`.
- Request Axios mengirim header `Authorization: Bearer <token>`.
- Logout menghapus `paw2_token` dan mengembalikan pengguna ke `/login`.
- Respons `401` selain kegagalan login menghapus token dan mengembalikan sesi ke kondisi belum login.
- Bila `VITE_API_KEY` diisi, Axios mengirim header `x-api-key`.

## Script

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run build` | Membangun bundle produksi ke `dist/` |
| `npm run preview` | Menyajikan hasil build |
| `npm run lint` | Menjalankan oxlint |
| `npm test` | Menjalankan unit test validasi |

## Screenshot

Semua screenshot (1536×930) tersedia di folder `screenshot/`. Terminal yang menjalankan `npm run dev` terlihat di kiri dan jendela Chrome di kanan. Nilai token pada screenshot DevTools disamarkan sebagai `[disamarkan]`.

1. `01-login.png` — Halaman login sebelum masuk.
2. `02-register-validasi.png` — Halaman register dengan pesan validasi inline, termasuk `alamat.kota`.
3. `03-daftar-ternak-user.png` — Daftar ternak setelah login sebagai user; tombol Hapus tidak tersedia.
4. `04-form-tambah-ternak.png` — Form tambah ternak dengan field kandang bersarang dan pilihan ras.
5. `05-form-tambah-validasi.png` — Validasi form tambah ternak untuk `beratKG` dan `kandang.kode`.
6. `06-detail-ternak.png` — Detail ternak lengkap dengan data ras dan asal daerah.
7. `07-form-ubah-ternak.png` — Form ubah ternak terisi data lama.
8. `08-detail-setelah-ubah.png` — Detail ternak setelah perubahan tersimpan.
9. `09-daftar-admin.png` — Daftar ternak sebagai admin; tombol Hapus terlihat.
10. `10-detail-admin.png` — Detail ternak sebagai admin dengan tombol Hapus.
11. `11-konfirmasi-hapus.png` — Dialog konfirmasi hapus ternak.
12. `12-daftar-setelah-hapus.png` — Daftar setelah ternak dihapus beserta pesan sukses.
13. `13-devtools-localstorage.png` — DevTools Application: `localStorage` key `paw2_token` dengan nilai disamarkan.
14. `14-devtools-network.png` — DevTools Network: request dengan header `Authorization: Bearer [disamarkan]`.
15. `15-redirect-tanpa-token.png` — Akses `/ternak` tanpa token dialihkan ke `/login`.
16. `16-halaman-404.png` — Halaman 404 untuk alamat yang tidak tersedia.
