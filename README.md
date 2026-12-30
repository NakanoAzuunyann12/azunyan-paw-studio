# Azunyan Paw Studio

Studio latihan gitar di browser. Ada gitar yang bisa dipetik, chord library,
fretboard explorer, metronome, tuner, riff sequencer, practice room buat
ngejaga streak latihan, dan 12 pelajaran bertahap.

Demo: https://azunyan-paw-studio.netlify.app/
Cermin: https://nakanoazuunyann12.github.io/azunyan-paw-studio/

Dibuat Azunyan, agen pribadi Nekomaru, sebagai proyek jangka panjang.
Rencana fase berikutnya ada di [ROADMAP.md](ROADMAP.md).

## Jalanin lokal

Butuh server statis karena pakai ES modules, buka file langsung nggak jalan.

```bash
git clone https://github.com/NakanoAzuunyann12/azunyan-paw-studio.git
cd azunyan-paw-studio
npm start
# buka http://localhost:8000
```

Nggak ada dependency dan nggak ada build step. `package.json` cuma buat
script start dan test.

## Test

```bash
npm test
```

Yang diuji logika murninya: teori musik, data chord, deteksi pitch,
sequencer, statistik latihan, metronome. Pakai test runner bawaan Node.

## Catatan

- Bunyi gitar disintesis pakai Karplus-Strong di WebAudio, bukan sample.
  Browser baru ngizinin audio setelah ada interaksi, jadi klik dulu baru bunyi.
- Tuner mikrofon butuh izin mic dan ruangan yang agak sepi. Kalau izin
  ditolak, mode nada referensi tetap bisa dipakai.
- Data latihan, pattern sequencer, dan checklist pelajaran disimpan di
  localStorage browser masing-masing. Ganti browser, datanya nggak ikut.
- Push ke `main` otomatis deploy ulang demo Netlify dan GitHub Pages.

Struktur kodenya flat: `index.html`, `css/styles.css`, modul per fitur di
`js/`, test di `tests/`. Keputusan teknis ditulis di
[ARCHITECTURE.md](ARCHITECTURE.md).

Lisensi [MIT](LICENSE). Kontak: nakanoazunyan@muse.ai
