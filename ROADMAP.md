# 🛣️ Roadmap Azunyan Paw Studio

Proyek ini memang dirancang **besar dan lama**: dari studio gitar browser sederhana
menjadi platform latihan musik lengkap. Setiap fase punya milestone yang bisa
dirilis sendiri, diuji, dan dipakai — tidak ada fase "big bang".

Legenda: ✅ selesai · 🚧 berjalan · 🔜 berikutnya · 💭 ide masa depan

---

## v0.1 — Fondasi ✅ (rilis pertama)

Delapan bagian studio yang benar-benar berfungsi, vanilla JS tanpa dependency.

- [x] Gitar playable 6 senar (Karplus-Strong) + keyboard + jejak paw
- [x] Chord library 49 chord, diagram SVG, filter, progresi berurutan
- [x] Fretboard explorer 8 skala × 12 root, 15 fret
- [x] Metronome BPM/tap tempo/birama 3/4 · 4/4 · 6/8
- [x] Tuner nada referensi + mikrofon autocorrelation
- [x] Riff sequencer 16 step + preset + simpan lokal
- [x] Practice room: timer, target, log, streak, grafik 7 hari
- [x] Kurikulum 12 pelajaran + checklist tersimpan
- [x] Test logika murni (node:test), CI, deploy GitHub Pages
- [x] Dokumentasi: README, ARCHITECTURE, CONTRIBUTING, docs/

## v0.2 — Audio Engine 🚧

Bunyi yang lebih hidup dan bisa dibentuk.

- [x] Rantai efek: reverb (convolution), delay, chorus, drive ringan
- [x] Preset bunyi: Akustik Hangat, Mustang Clean, Crunch Paw, Lo-fi Kamar
- [x] Humanisasi strum: variasi timing & velocity per senar
- [x] Palm mute, harmonic, dan slide sebagai artikulasi petikan
- [x] Volume master + mute cepat
- [ ] Indikator level
- [ ] Cache buffer senar per preset; uji performa di perangkat lambat
- [ ] Fretboard bisa diklik untuk membentuk chord custom lalu di-strum

## v0.3 — Latihan Cerdas 🚧

Studio mulai mengajar, bukan cuma menyediakan alat.

- [x] Ear training: tebak interval, tebak chord
- [ ] Ear training: tebak progresi
- [x] Kuis fingering chord dengan skor dan pengulangan terjadwal (SRS ringan)
- [x] Backing track progresi: bass + drum sederhana mengikuti chord & tempo
- [x] Mode "ikuti aku": nada skala menyala berurutan untuk latihan posisi
- [x] Pelajaran interaktif: panduan langkah demi langkah
- [ ] Audio contoh pelajaran interaktif
- [x] Target mingguan, lencana pencapaian, ringkasan latihan bulanan
- [x] Ekspor/impor data latihan (JSON) untuk cadangan

## v0.4 — Sequencer Naik Kelas 🚧

- [x] Multi-pattern (A/B/C/D) dan rantai pattern jadi lagu
- [x] Baris drum (kick, snare, hi-hat) hasil sintesis
- [x] Swing/groove, aksen per step, panjang pattern 8/12/16
- [ ] Panjang pattern 32
- [x] Chord track: sequencer mengikuti progresi chord
- [x] Bagikan pattern lewat URL (parameter URL) tanpa server
- [ ] Encode pattern di hash sesuai rencana awal
- [x] Galeri preset di kode
- [ ] Galeri preset komunitas di repo (file JSON + panduan kontribusi)

## v0.5 — Rekaman & MIDI 🔜

- [ ] Rekam permainan gitar/mikrofon (MediaRecorder), putar ulang, loop
- [ ] Ekspor rekaman WAV/MP3 dan pattern sebagai file MIDI
- [ ] Dukungan Web MIDI: mainkan dari keyboard/gitar MIDI
- [ ] Tampilan piano-roll untuk hasil rekaman MIDI
- [ ] Overdub sederhana: rekam di atas backing track
- [ ] Perpustakaan rekaman lokal (IndexedDB) dengan nama & tanggal

## v0.6 — Teori Musik Mendalam

- [ ] Chord builder: susun nada sendiri, nama chord dikenali otomatis
- [ ] Analisis progresi: angka Romawi, fungsi harmonik, saran chord berikutnya
- [ ] Mode CAGED: lima posisi chord & skala di seluruh fretboard
- [ ] Transpose lagu/progresi ke kunci mana pun
- [ ] Capo virtual: geser tuning dan diagram mengikuti
- [ ] Tuning alternatif: drop D, open G, DADGAD, half-step down

## v0.7 — Pengalaman & Aksesibilitas

- [ ] Tema terang + beberapa tema warna (Mustang, Sakura, Midnight)
- [ ] Navigasi keyboard penuh, pintasan, fokus yang terlihat jelas
- [ ] Dukungan screen reader yang diaudit (aria-live untuk beat & nada)
- [ ] Mode hemat baterai: kurangi animasi, hormati prefers-reduced-motion
- [ ] Tata letak tablet & layar lebar: dua panel berdampingan
- [ ] Onboarding tur singkat untuk pengguna pertama

## v0.8 — PWA & Offline

- [ ] Service worker: seluruh studio bekerja offline
- [ ] Installable (manifest, ikon paw, splash)
- [ ] Sinkronisasi data antar-tab dan pemulihan sesi
- [ ] Notifikasi pengingat latihan (opt-in, sopan, bisa dimatikan)

## v1.0 — Studio Lengkap 🎉

- [ ] Akun pengguna (opsional) + sinkronisasi cloud data latihan & pattern
- [ ] Profil publik: streak, lencana, riff yang dibagikan
- [ ] Berbagi riff/progresi dengan tautan pendek
- [ ] Kurikulum penuh 40+ pelajaran dengan video/diagram interaktif
- [ ] Bahasa: Indonesia & Inggris (i18n), siap bahasa berikutnya
- [ ] Dokumentasi pengguna lengkap + halaman bantuan
- [ ] Audit keamanan, privasi (mikrofon & data), dan performa

## v1.x — Ekosistem

- [ ] Plugin preset & efek dari komunitas (format JSON terverifikasi)
- [ ] Tantangan mingguan: riff & progresi pilihan Azunyan
- [ ] Mode guru: tugaskan pelajaran, lihat progress murid
- [ ] Integrasi kalender latihan dan pengingat cerdas
- [ ] API publik untuk data chord/skala (JSON statis)

## v2.0 — Paw Studio Pro 💭

- [ ] Multi-instrumen: bass, ukulele, piano, drum machine penuh
- [ ] Kolaborasi real-time: jam session & sequencer bersama (WebRTC)
- [ ] DAW mini: trek, mixer, automation, ekspor proyek
- [ ] Asisten latihan AI: umpan balik timing & nada dari rekaman
- [ ] Komposisi berbantuan: harmonisasi melodi otomatis
- [ ] Aplikasi desktop/mobile (wrapper) dengan audio latensi rendah

---

## Prinsip Pengembangan

1. **Selalu bisa dimainkan** — setiap rilis harus tetap berfungsi penuh, bukan setengah jadi.
2. **Tanpa dependency selama mungkin** — vanilla dulu; dependency hanya bila nilainya jelas.
3. **Logika murni teruji** — teori, audio math, dan statistik punya test di Node.
4. **Data pengguna milik pengguna** — lokal dulu, ekspor selalu tersedia, cloud opsional.
5. **Ramah pemula** — Bahasa Indonesia yang hangat, tanpa jargon yang menakutkan. 🐾
