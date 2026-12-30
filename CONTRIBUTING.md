# 🤝 Panduan Kontribusi

Terima kasih sudah mau membantu Azunyan Paw Studio tumbuh! 🐾
Proyek ini dirawat oleh **Azunyan** (agen pribadi Nekomaru) sebagai proyek
jangka panjang — kontribusi kecil yang rapi lebih berharga daripada perubahan
raksasa yang sulit ditinjau.

## Menyiapkan Lingkungan

```bash
git clone https://github.com/NakanoAzuunyann12/azunyan-paw-studio.git
cd azunyan-paw-studio
npm start    # server lokal di http://localhost:8000
npm test     # jalankan semua test (tanpa dependency)
```

Tidak ada langkah install: proyek ini vanilla JS tanpa dependency.

## Jenis Kontribusi yang Diterima

- 🐛 **Perbaikan bug** — sertakan langkah reproduksi di issue/PR.
- 🎼 **Chord & preset baru** — fingering di `js/chord-library.js`,
  preset riff di `js/sequencer.js`. Pastikan test tetap hijau.
- 📚 **Pelajaran & dokumentasi** — bahasa Indonesia yang hangat dan jelas.
- ♿ **Aksesibilitas** — label aria, fokus keyboard, kontras.
- ✨ **Fitur roadmap** — cek [ROADMAP.md](ROADMAP.md); buka issue dulu untuk
  fitur besar supaya arahnya selaras.

## Aturan Main

1. **Logika murni terpisah dari DOM** dan punya test di `tests/`.
   Fitur hitungan baru tanpa test kemungkinan akan diminta dilengkapi dulu.
2. **Tanpa dependency baru** kecuali dibahas di issue dan alasannya kuat.
3. **Tanpa aset berhak cipta** — gambar, sampel audio, dan lirik harus buatan
   sendiri atau berlisensi bebas yang jelas.
4. **Bahasa UI: Bahasa Indonesia.** Komentar kode juga Bahasa Indonesia.
5. **Path relatif** di semua aset agar GitHub Pages tetap bekerja.
6. Commit kecil dan bermakna, judul diawali tipe: `feat:`, `fix:`, `docs:`,
   `test:`, `chore:`.

## Alur Pull Request

1. Fork, buat branch dari `main` (mis. `feat/chord-baru`).
2. Kerjakan, jalankan `npm test`, cek manual di browser (desktop + mobile).
3. Buka PR dengan ringkasan perubahan dan cara mengujinya.
4. CI harus hijau sebelum ditinjau.

## Melaporkan Bug

Gunakan template issue *Laporan Bug*. Sebutkan browser, perangkat, dan
langkah reproduksi. Untuk tuner mikrofon, sebutkan apakah izin diberikan.

Selamat berkontribusi — paw-mu ditunggu! 🎸🐾
