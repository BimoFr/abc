# Daily Planner — React + Vite + Tailwind CSS

Proyek ini adalah aplikasi Daily Planner modern yang dibangun dengan **React**, **Vite**, dan **Tailwind CSS**. Desain menekankan frontend/UI responsif dengan layanan penyimpanan sementara di browser menggunakan `localStorage`.

## 📁 Struktur Project

```
praktikum/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── .gitignore
└── src/
    ├── App.jsx
    ├── main.jsx
    └── index.css
```

## 🚀 Cara Menjalankan

1. Buka terminal di folder `praktikum`
2. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka URL yang muncul di browser

## ✨ Fitur Utama

- Tambah, hapus, dan tandai aktivitas selesai
- Filter aktivitas: Semua / Pending / Selesai
- Live preview saat mengetik aktivitas
- Validasi form: nama, kategori, tanggal
- Tema Light/Dark yang disimpan di `localStorage`
- Responsive UI dengan Tailwind CSS
- Data persist di browser dengan `localStorage`

## 🛠 Teknologi

- React 18
- Vite
- Tailwind CSS
- JavaScript modern (hooks, array methods)

## 🧠 Komponen Utama

- `src/App.jsx` — Logika aplikasi dan tampilan utama
- `src/main.jsx` — Entry point React
- `src/index.css` — Konfigurasi Tailwind dan styling global

## 📌 Catatan

- Proyek ini menggunakan `localStorage` untuk menyimpan aktivitas dan tema.
- Backend tidak diperlukan.
- Fokus utama adalah tampilan front-end dan interaksi UI.
