# 🎼 Teori Musik di Paw Studio

Dokumen ini menjelaskan konsep teori yang dipakai studio, supaya kamu bisa
memahami *kenapa* sesuatu terdengar seperti itu — bukan cuma menghafal bentuk.

## Nada, MIDI, dan Frekuensi

Studio memakai nomor MIDI sebagai bahasa internal nada: **A4 = MIDI 69 = 440 Hz**.
Setiap naik 12 nomor MIDI, frekuensi berlipat dua (satu oktaf):

```
frekuensi = 440 × 2^((midi − 69) / 12)
```

Tuning standar gitar (senar 6 → 1): **E2 A2 D3 G3 B3 E4**
(MIDI 40, 45, 50, 55, 59, 64). Fret ke-*n* menaikkan nada senar sebanyak
*n* semitone, jadi senar 6 fret 12 kembali ke E, satu oktaf lebih tinggi.

Deviasi nada diukur dalam **cents**: 100 cents = 1 semitone. Tuner menganggap
nada "pas" bila dalam ±5 cents — cukup untuk telinga manusia pada umumnya.

## Skala

Skala adalah pola interval (dalam semitone) dari nada root:

| Skala | Interval | Rasa |
| --- | --- | --- |
| Mayor (Ionian) | 0 2 4 5 7 9 11 | Cerah, selesai |
| Minor natural | 0 2 3 5 7 8 10 | Sendu, dalam |
| Pentatonik mayor | 0 2 4 7 9 | Manis, aman untuk solo |
| Pentatonik minor | 0 3 5 7 10 | Rock/blues, ekspresif |
| Blues | 0 3 5 6 7 10 | Pentatonik minor + "blue note" |
| Dorian | 0 2 3 5 7 9 10 | Minor yang berharap |
| Mixolydian | 0 2 4 5 7 9 10 | Mayor yang santai/funky |
| Minor harmonik | 0 2 3 5 7 8 11 | Dramatis, nuansa timur |

Di Fretboard Explorer, label **derajat** menunjukkan posisi nada dalam skala
(1 = root). Berlatih menyebut derajat melatih telinga lebih cepat daripada
menghafal nama nada saja.

## Chord

Chord dibangun dari nada-nada skala yang ditumpuk per tiga (triad):

- **Mayor** = 1–3–5 (ceria)
- **Minor** = 1–♭3–5 (sendu)
- **Dominant 7** = 1–3–5–♭7 (tegang, ingin pulang ke I)
- **Major 7** = 1–3–5–7 (lembut, jazzy)
- **Minor 7** = 1–♭3–5–♭7 (santai, soulful)
- **Sus2/Sus4** = nada ketiga diganti 2 atau 4 (menggantung)
- **Add9** = triad mayor + nada 9 (lapang, dreamy)
- **Power chord** = 1–5 saja (tegas, netral — andalan riff rock)

Diagram di Chord Library dibaca dari senar 6 (kiri) ke senar 1 (kanan);
`×` berarti senar tidak dibunyikan, lingkaran kecil berarti senar terbuka.

## Progresi

Progresi adalah urutan chord yang terasa seperti kalimat. Yang disediakan:

- **I–V–vi–IV** (C–G–Am–F): progresi pop paling terkenal di dunia.
- **vi–IV–I–V**: versi galau dari keluarga yang sama.
- **ii–V–I** (Dm7–G7–Cmaj7): tulang punggung jazz.
- **Blues**: chord dominant 7 yang saling mendorong pulang.

Coba mainkan progresi yang sama di tempo berbeda — rasanya berubah total.

## Ritme & Birama

- **4/4**: empat ketukan per biras, aksen di ketukan 1.
- **3/4**: tiga ketukan, rasa waltz yang berputar.
- **6/8**: enam eighth-note dalam dua kelompok tiga — rasa ayun.
  Di metronome studio, BPM 6/8 dihitung per ketukan seperempat,
  kliknya per eighth-note.

Latihan dengan metronome pelan yang stabil jauh lebih efektif daripada
tempo cepat yang berantakan. Naikkan 4 BPM setiap kali terasa mudah. 🐾
