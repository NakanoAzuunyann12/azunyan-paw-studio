# 🛠️ Panduan Pengembangan

## Prasyarat

- Browser modern (Chrome, Edge, Firefox, Safari terbaru).
- Node.js 20+ hanya untuk menjalankan test — aplikasi tidak membutuhkannya.
- Python 3 untuk server lokal bawaan (`npm start`), atau server statis apa pun.

## Menjalankan

```bash
npm start        # http://localhost:8000
npm test         # node --test "tests/*.test.js"
```

ES modules tidak bisa dimuat dari `file://` di sebagian browser, jadi selalu
pakai server lokal saat mengembangkan.

## Peta Kode

| Berkas | Peran | Jenis |
| --- | --- | --- |
| `index.html` | Rangka 8 panel tab | Markup |
| `css/styles.css` | Seluruh tema & tata letak | CSS |
| `js/app.js` | Navigasi tab, inisialisasi | UI |
| `js/music-theory.js` | Nada, skala, tuning | Murni ✅ teruji |
| `js/chord-library.js` | Data chord & progresi | Murni ✅ teruji |
| `js/pitch.js` | Autocorrelation | Murni ✅ teruji |
| `js/audio.js` | Mesin WebAudio | Browser |
| `js/guitar.js` … `js/lessons.js` | UI per bagian | Browser (+ murni di sequencer/practice/metronome) |

Lihat [ARCHITECTURE.md](../ARCHITECTURE.md) untuk alasan di balik struktur ini.

## Menambah Chord Baru

1. Tambahkan fingering ke `SHAPES` di `js/chord-library.js`
   (array 6 angka senar 6→1, `-1` = mute, `0` = terbuka).
2. Bila suffix-nya baru, tambahkan labelnya ke `TYPE_LABELS`.
3. Jalankan `npm test` — test memvalidasi bentuk semua chord otomatis.

## Menambah Skala Baru

Tambahkan entri ke `SCALES` di `js/music-theory.js` dengan `label` dan
`intervals`. Fretboard Explorer akan menampilkannya otomatis, dan test
memastikan intervalnya valid.

## Menambah Preset Riff

Tambahkan objek ke `PRESETS` di `js/sequencer.js`: 8 baris string 16 karakter,
`x` = aktif, `.` = kosong. Baris atas = nada tertinggi.

## Aturan yang Dijaga

- Modul murni tidak boleh menyentuh DOM/`window` saat diimpor.
- Semua path aset relatif (GitHub Pages).
- Akses `localStorage` selalu dalam `try/catch`.
- Bunyi hanya dibuat setelah gestur pengguna (kebijakan autoplay browser).
- Mikrofon: minta izin hanya saat pengguna menekan tombol, matikan track
  saat selesai, dan selalu sediakan jalan tanpa mikrofon.

## Debug Audio

- Tidak ada bunyi? Periksa `audio.ensure()` terpanggil dari gestur pengguna
  dan `AudioContext.state === 'running'` di konsol.
- Bunyi pecah? Turunkan velocity atau periksa kompresor di `js/audio.js`.
- Timing goyang? Metronome/sequencer memakai lookahead scheduler; jangan
  menggantinya dengan `setInterval` per ketukan.

## Rilis

1. Perbarui `CHANGELOG.md` dan versi di `package.json`.
2. Tag `vX.Y.Z`, push — CI menjalankan test, workflow Pages men-deploy.
3. Tandai milestone selesai di `ROADMAP.md`. 🎉
