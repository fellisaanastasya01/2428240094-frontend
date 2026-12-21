# Peternakan 2428240094 — Frontend PAW II

Frontend React + Vite untuk Kuis 2, Kuis 3, dan Tugas 4 Praktikum Pemrograman Web (PAW) II.

- Nama: Fellisa Anastasya
- NIM: 2428240094
- Kelas: SI5B
- Topik: 26 Peternakan

Frontend ini memakai API backend Peternakan di `C:/Users/muhri/orca/uts_paw2_2428240094` dengan autentikasi JWT Bearer dan role `user`/`admin`.

## Teknologi

- React 19 + Vite
- React Router
- Axios
- CSS polos (tanpa UI library)
- `node:test` untuk unit test validasi

## Menjalankan aplikasi

### 1. Jalankan backend terlebih dahulu

Dari folder backend `uts_paw2_2428240094`:

```bash
npm install
# salin .env.example menjadi .env lalu isi bila perlu
npm run seed
npm start
```

Pastikan MongoDB tersedia dan backend berjalan di `http://localhost:3001`. Seed membuat 3 ras, 5 ternak, dan 2 akun demo.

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
| `VITE_PROXY_TARGET` | `http://localhost:3001` | Target proxy pengembangan Vite |
| `VITE_API_KEY` | kosong | Opsional; isi bila backend mengaktifkan `API_KEY` |

File `.env`, `node_modules`, dan `dist` diabaikan git.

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

## Checklist screenshot

Ambil screenshot secara manual. Folder `screenshots/` sengaja tidak dibuat di repositori.

**Syarat wajib:** terminal yang menjalankan `npm run dev` harus terlihat di setiap screenshot browser.

1. Halaman login sebelum masuk.
2. Halaman register kosong setelah klik Daftar, memperlihatkan pesan validasi inline termasuk `alamat.kota`.
3. Halaman daftar ternak setelah login sebagai user, memperlihatkan data seed dan tidak ada tombol Hapus.
4. Form tambah ternak dengan field kandang bersarang dan pilihan ras; sertakan validasi `beratKG` 0 atau `kandang.kode` kosong.
5. Halaman detail ternak lengkap dengan data ras dan asal daerah.
6. Form ubah ternak terisi data lama, lalu halaman detail setelah perubahan tersimpan.
7. Login sebagai admin: tombol Hapus terlihat di daftar/detail, konfirmasi hapus, dan daftar setelah data terhapus.
8. DevTools: `localStorage` menampilkan key `paw2_token` dan tab Network menampilkan header request `Authorization: Bearer ...`; samarkan nilai token pada screenshot.
9. Akses `/ternak` tanpa token diarahkan ke `/login`.
