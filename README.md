# Tracker Makan Mie Instan 🍜🎀💕

Sebuah aplikasi pelacak konsumsi mie instan bulanan dengan desain super lucu, imut, gemes, dan estetik berwarna pink. Aplikasi ini dibuat khusus untuk memantau seberapa banyak mie yang dikonsumsi dan memberikan alarm peringatan kesehatan interaktif demi mendeteksi pemicu sakit perut sebelah kanan bawah.

Proyek ini dibangun menggunakan **Next.js** dan **Tailwind CSS v4**

---

## ✨ Fitur-Fitur Utama

1.  **🌸 Desain Pink Estetik**: 
    Tema warna pink pastel, putih susu, efek melayang (*float animation*), efek getar alarm bahaya (*wiggle animation*), dan background motif titik-titik pink (*polka dot pattern*).
2.  **📅 Kalender Dinamis Bulanan**: 
    Kalender interaktif untuk mencatat tanggal makan mie secara visual dengan menempelkan emoji mie pedas (🌶️), mie tidak pedas (🍜), atau sakit perut (🩹).
3.  **🖱️ Pencatatan Sekali Klik (Button-Only)**: 
    Tidak perlu mengetik teks sama sekali! Cukup pilih tanggal di kalender dan tekan tombol aksi instan untuk mencatat.
4.  **🎵 Synthesizer Suara Lucu (Web Audio API)**: 
    Bunyi efek suara *"plop/ping"* yang dihasilkan langsung dari kode program setiap kali tombol ditekan.
5.  **🚨 Alarm Peringatan Lambung & Usus (Health Status)**: 
    *   **Aman (0-3 kali)**: Indikator hijau ceria.
    *   **Peringatan (4-6 kali)**: Indikator kuning lembut.
    *   **Bahaya (7+ kali)**: Indikator merah tebal berdenyut dan bergetar, memperingatkan bahaya radang usus buntu serta mengedukasi korelasi sakit perut.

---

## 🛠️ Tech Stack & Modul

*   **Framework**: Next.js 16.2.10 (App Router)
*   **Library**: React 19.2.4
*   **Styling**: Tailwind CSS v4.x (menggunakan sintaks `@theme` kustom)
*   **Bahasa**: TypeScript (Penerapan tipe aman dengan antarmuka objek)
*   **Audio**: Web Audio API (membangkitkan frekuensi suara secara pemrograman)
*   **Penyimpanan**: Browser Local Storage (Simulasi basis data offline)

---

## 🚀 Cara Menjalankan Aplikasi di Komputer Anda

Ikuti langkah mudah berikut di terminal komputer Anda:

1.  **Persiapan Folder & Dependensi**:
    Pastikan Anda berada di direktori proyek, lalu jalankan instalasi:
    ```bash
    npm install
    ```
2.  **Menjalankan Server Lokal**:
    Jalankan server pengembangan dengan konfigurasi bundler Webpack agar berjalan stabil di Windows:
    ```bash
    npm run dev
    ```
3.  **Buka di Browser**:
    Buka browser pilihan Anda dan akses alamat berikut:
    👉 **[http://localhost:3000](http://localhost:3000)**


*Dibuat oleh timus dengan rasa cinta untuk kesehatan lambung dan usus timus! Tetap batasi makan mie instan ya!* 🍜💖🩹
