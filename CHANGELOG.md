# 📜 Changelog

Semua perubahan penting Azunyan Paw Studio dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/),
versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [Belum Dirilis]

### Direncanakan
- v0.2 Audio Engine: efek, preset bunyi, artikulasi (lihat ROADMAP.md).

## [0.1.0] — 2026-12-30

Rilis fondasi pertama. Pengembangan besar dari prototipe *Azunyan Paw Chord*.

### Ditambahkan
- 🎸 Gitar playable 6 senar: sintesis Karplus-Strong, klik/ketuk, keyboard
  `1`–`6`, animasi senar, jejak paw, strum naik/turun, riff bawaan.
- 🎼 Chord library: 49 chord dengan diagram fingering SVG, filter root/tipe,
  pencarian, strum, dan 7 progresi populer berurutan mengikuti tempo.
- 🗺️ Fretboard explorer: 8 skala × 12 root di 15 fret, highlight root,
  label nama nada/derajat, klik nada berbunyi.
- ⏱️ Metronome: BPM 30–240, tap tempo, birama 3/4 · 4/4 · 6/8, aksen,
  visual beat, nama tempo.
- 🎯 Tuner: nada referensi 6 senar + mode mikrofon autocorrelation dengan
  indikator cents; penolakan izin ditangani ramah.
- 🎛️ Riff sequencer 16 step × 8 nada pentatonik, preset, acak, bersihkan,
  tempo, tersimpan di `localStorage`.
- 🔥 Practice room: timer, target harian, log sesi, streak, total menit,
  grafik batang 7 hari.
- 📚 Kurikulum 12 pelajaran bertahap dengan checklist dan progress tersimpan.
- Tema gelap hangat merah Mustang + pink paw, responsif, aksesibilitas dasar.
- Test logika murni dengan `node:test` (22 test), CI, workflow GitHub Pages,
  template issue, dan dokumentasi lengkap (README, ROADMAP, ARCHITECTURE,
  CONTRIBUTING, docs/).
