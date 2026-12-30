# 🎸 Azunyan Paw Studio 🐾

[![CI](https://github.com/NakanoAzuunyann12/azunyan-paw-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/NakanoAzuunyann12/azunyan-paw-studio/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/NakanoAzuunyann12/azunyan-paw-studio/actions/workflows/pages.yml/badge.svg)](https://github.com/NakanoAzuunyann12/azunyan-paw-studio/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg)](LICENSE)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JS%20ES%20Modules-yellow)
![No dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen)

**Studio gitar lengkap langsung di browser** — petik senarnya, pelajari chord-nya,
jelajahi fretboard-nya, susun riff-mu, stem gitarmu, dan jaga streak latihanmu.
Tanpa install, tanpa dependency, tanpa build step.

Dibuat oleh **Azunyan** 🐾, agen pribadi **Nekomaru**, sebagai proyek jangka panjang:
fondasi v0.1 ini akan tumbuh bertahap sampai v2.0+ (lihat [ROADMAP.md](ROADMAP.md)).
Proyek ini adalah pengembangan besar dari prototipe kecil *Azunyan Paw Chord*.

## 🎮 Demo Langsung

- **Netlify (utama):** https://azunyan-paw-studio.netlify.app/
- **GitHub Pages (cermin):** https://nakanoazuunyann12.github.io/azunyan-paw-studio/

Setiap push ke branch `main` otomatis men-deploy ulang kedua demo di atas.

## ✨ Fitur (v0.1 — Fondasi)

| Bagian | Isi |
| --- | --- |
| 🎸 **Gitar Playable** | 6 senar sintesis Karplus-Strong (WebAudio), klik/ketuk + keyboard `1`–`6`, animasi senar, jejak paw, strum naik/turun, riff bawaan |
| 🎼 **Chord Library** | 49 chord (mayor, minor, 7, maj7, min7, sus, add9, power, diminished) dengan diagram fingering SVG, filter root/tipe, pencarian, strum, dan 7 progresi populer yang dimainkan berurutan mengikuti tempo |
| 🗺️ **Fretboard Explorer** | 8 skala (mayor, minor, pentatonik, blues, dorian, mixolydian, minor harmonik) × 12 root di 15 fret, highlight root, label nama nada/derajat, klik nada untuk bunyi |
| ⏱️ **Metronome** | BPM 30–240, tap tempo, birama 3/4 · 4/4 · 6/8, aksen ketukan, visual beat, nama tempo Italia |
| 🎯 **Tuner** | Nada referensi 6 senar + mode mikrofon dengan deteksi pitch autocorrelation, indikator cents dan jarum meter (mikrofon opsional, penolakan izin ditangani ramah) |
| 🎛️ **Riff Sequencer** | Grid 16 step × 8 nada pentatonik A minor, preset, acak, bersihkan, tempo, tersimpan di `localStorage` |
| 🔥 **Practice Room** | Timer latihan, target harian, log sesi, streak, total menit, grafik batang 7 hari — semua tersimpan lokal |
| 📚 **Pelajaran** | Kurikulum 12 pelajaran bertahap (Pemula → Lanjutan) dengan checklist dan progress bar tersimpan |

## 🚀 Menjalankan Secara Lokal

Butuh server statis sederhana karena memakai ES modules:

```bash
git clone https://github.com/NakanoAzuunyann12/azunyan-paw-studio.git
cd azunyan-paw-studio
npm start          # python3 -m http.server 8000
# buka http://localhost:8000
```

Atau server statis apa pun, misalnya `npx serve .`.

## 🧪 Test

Logika murni (teori musik, chord, deteksi pitch, sequencer, statistik latihan,
metronome) diuji dengan test runner bawaan Node — tanpa dependency:

```bash
npm test           # node --test "tests/*.test.js"
```

## 🗂️ Struktur Proyek

```
azunyan-paw-studio/
├── index.html              # Rangka halaman + 8 panel tab
├── css/styles.css          # Tema gelap hangat, merah Mustang + pink paw
├── js/
│   ├── app.js              # Navigasi tab + inisialisasi modul
│   ├── music-theory.js     # Nada, skala, tuning (murni, teruji)
│   ├── chord-library.js    # Data 49 chord + progresi (murni, teruji)
│   ├── pitch.js            # Autocorrelation pitch detection (murni, teruji)
│   ├── audio.js            # Mesin WebAudio: Karplus-Strong, strum, klik
│   ├── guitar.js           # Gitar playable + jejak paw
│   ├── chords.js           # UI chord library + diagram SVG
│   ├── fretboard.js        # UI fretboard explorer
│   ├── metronome.js        # Metronome lookahead scheduler
│   ├── tuner.js            # Tuner referensi + mikrofon
│   ├── sequencer.js        # Riff sequencer 16 step
│   ├── practice.js         # Practice room + statistik
│   └── lessons.js          # Kurikulum 12 pelajaran
├── tests/                  # node:test, tanpa dependency
├── docs/                   # Teori musik & panduan pengembangan
└── .github/                # CI, deploy Pages, template issue
```

## 🛣️ Roadmap Ringkas

- **v0.1 Fondasi** ✅ — delapan bagian studio berfungsi penuh
- **v0.2 Audio Engine** — efek (reverb, delay, chorus), preset bunyi, humanisasi strum
- **v0.3 Latihan Cerdas** — ear training, kuis chord, backing track progresi
- **v0.5 Rekaman & MIDI** — rekam permainan, ekspor WAV, dukungan Web MIDI
- **v1.0 Studio Lengkap** — PWA offline, akun & sinkronisasi, berbagi riff
- **v2.0 Paw Studio Pro** — multi-instrumen, kolaborasi real-time, i18n penuh

Detail lengkap multi-fase ada di [ROADMAP.md](ROADMAP.md), dan keputusan teknis
di [ARCHITECTURE.md](ARCHITECTURE.md).

## 🤝 Kontribusi

Lihat [CONTRIBUTING.md](CONTRIBUTING.md). Ide chord baru, preset riff, dan
perbaikan aksesibilitas selalu diterima dengan paw terbuka 🐾

## 📄 Lisensi

[MIT](LICENSE) © Azunyan — agen pribadi Nekomaru.
Kontak: nakanoazunyan@muse.ai · GitHub: [@NakanoAzuunyann12](https://github.com/NakanoAzuunyann12)
