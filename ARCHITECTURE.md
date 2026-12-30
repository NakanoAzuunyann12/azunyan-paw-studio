# 🏗️ Arsitektur Azunyan Paw Studio

## Gambaran Umum

Aplikasi web statis satu halaman, vanilla HTML/CSS/JavaScript ES modules,
tanpa dependency dan tanpa build step. Semua path relatif sehingga siap
di-deploy ke GitHub Pages apa adanya. Data pengguna disimpan di `localStorage`
dengan namespace `azunyan-paw-studio:*`.

```
index.html ──► js/app.js ──► modul UI per bagian ──► js/audio.js (WebAudio)
                    │                    │
                    └──── modul murni ◄──┘   (music-theory, chord-library,
                                              pitch, pattern, statistik)
```

## Lapisan

### 1. Logika murni (tanpa DOM, teruji di Node)

| Modul | Tanggung jawab |
| --- | --- |
| `js/music-theory.js` | Nama nada, konversi MIDI↔frekuensi, tuning, skala, derajat, cents |
| `js/chord-library.js` | Data fingering 49 chord, parsing nama, filter, progresi |
| `js/pitch.js` | Deteksi pitch autocorrelation untuk tuner mikrofon |
| `js/sequencer.js` (sebagian) | Operasi pattern: buat, toggle, acak, serialisasi |
| `js/practice.js` (sebagian) | Streak, menit per hari, ringkasan 7 hari |
| `js/metronome.js` (sebagian) | Interval ketukan, aksen, clamp BPM |

Modul murni tidak menyentuh `window`/`document` saat diimpor, sehingga
`node --test` bisa mengujinya langsung. Ini aturan keras proyek: fitur baru
yang punya logika hitungan harus memisahkan bagian murninya.

### 2. Mesin audio (`js/audio.js`)

- Satu `AudioContext` malas (lazy) yang dibuat setelah gestur pengguna pertama.
- Senar disintesis dengan **Karplus-Strong**: burst noise dalam ring buffer
  sepanjang satu periode nada, dirata-ratakan dengan damping. Hasilnya di-cache
  sebagai `AudioBuffer` per frekuensi, jadi petikan berikutnya murah.
- Rantai keluaran: sumber → lowpass hangat → gain → kompresor → destination.
- API kecil: `pluck`, `strum`, `tone` (referensi tuner), `click` (metronome).
- Penjadwalan presisi memakai pola *lookahead scheduler*: `setInterval` 25 ms
  menjadwalkan bunyi hingga 0,12 detik ke depan pada jam audio, visual
  disinkronkan lewat antrean waktu. Dipakai metronome dan sequencer.

### 3. Modul UI per bagian

Setiap bagian (gitar, chord, fretboard, metronome, tuner, sequencer, latihan,
pelajaran) punya modul `initX(panel)` yang hanya menyentuh DOM di dalam
panelnya. `js/app.js` memasang navigasi tab (klik + panah keyboard, hash URL)
dan memanggil semua init. Panel disembunyikan dengan atribut `hidden`.

### 4. Penyimpanan

| Kunci | Isi |
| --- | --- |
| `azunyan-paw-studio:sequencer` | Pattern riff (string `x/.`) + BPM |
| `azunyan-paw-studio:practice` | Sesi latihan + target harian |
| `azunyan-paw-studio:lessons` | ID pelajaran selesai |

Semua akses dibungkus `try/catch`: bila `localStorage` tidak tersedia
(mode privat, dsb.), aplikasi tetap berjalan tanpa penyimpanan.

## Keputusan Penting

- **Tanpa framework/build**: proyek jangka panjang harus mudah dirawat
  bertahun-tahun; ES modules native cukup dan tidak akan usang.
- **Sintesis, bukan sampel**: tidak ada file audio berhak cipta, ukuran repo
  kecil, dan nada apa pun bisa dibunyikan (fretboard, sequencer, chord custom).
- **Diagram chord sebagai SVG hasil generate**: tajam di semua layar,
  bisa diakses screen reader lewat `aria-label`, tanpa aset gambar.
- **Mikrofon opsional**: tuner tetap berguna penuh dengan nada referensi;
  izin ditolak → pesan ramah, bukan error.
- **Bahasa Indonesia di UI**: pengguna utama berbahasa Indonesia; i18n
  direncanakan di v1.0 (lihat ROADMAP).

## Pengujian

- `npm test` menjalankan `node --test "tests/*.test.js"` (22 test saat v0.1).
- CI GitHub Actions menjalankan test yang sama pada push/PR.
- Pemeriksaan sintaks: `node --check` untuk semua file JS.

## Arah Berikutnya

Lihat [ROADMAP.md](ROADMAP.md). Penambahan besar (efek audio, rekaman, MIDI,
PWA, sinkronisasi) dirancang sebagai modul baru di lapisan yang sama agar
fondasi v0.1 tidak perlu dibongkar.
