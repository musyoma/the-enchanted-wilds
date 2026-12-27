# The Enchanted Wilds

**The Enchanted Wilds** adalah game petualangan **2D Top-Down Adventure & Puzzle** bergaya *Hand-Drawn Storybook* yang hangat, ceria, dan ramah anak usia **1–8 tahun** (tanpa *Game Over*). Dibangun sebagai **Progressive Web App (PWA)** sehingga dapat langsung dimainkan di HP, tablet, maupun desktop dan dipasang ke layar utama (*Add to Home Screen*).

> **Mainkan langsung:** [https://musyoma.github.io/the-enchanted-wilds/](https://musyoma.github.io/the-enchanted-wilds/)

---

## Fitur Utama (v2.2.0 — Ultimate Family Edition)

- **8 Arc Cerita Lengkap (40 Lokasi):** Dari *Whispering Woods* hingga babak pamungkas *The Last Guardian*, lengkap dengan sistem **penguncian progres berurutan** (*Strict Sequential Arc Lock*) agar petualangan berjalan tahap demi tahap.
- **5 Penjaga Cilik dengan Party Follow & Switch 1-Tap:** Kelima karakter berjalan bersama dengan kemampuan unik masing-masing:
  - **Aisy** — *Enchanted Compass / Pathfinder's Insight* (membuka jejak rahasia & simbol kuno)
  - **Salma** — *Guardian Staff / Courage Shield* (kubah perisai pelindung)
  - **Mikayla** — *Blooming Charm / Heart of Bloom* (menumbuhkan bunga & menenangkan makhluk)
  - **Fatima** — *Star Bell / Nature Whisper* (berbicara dengan hewan & akar pohon)
  - **Kana** — *Pendant of Light / Ancient Light* (mengusir kabut bayangan & memulihkan energi)
- **Ramah Anak & Anti-Game Over:** Dilengkapi *Smart Hint* (kilau potret & bantuan kelinci Pip), kontrol *floating joystick* + *tap-to-move*, serta dukungan orientasi *landscape* adaptif.
- **3 Slot Profil Keluarga (Multi-Save):** Simpan progres terpisah untuk 3 pemain/keluarga lengkap dengan fitur **Ekspor & Impor Progres (`.json`)**.
- **Personalisasi Penuh:** Ubah nama 5 karakter (tersinkron di seluruh dialog, HUD, dan TTS) serta pilih **4 palet warna baju & kerudung**.
- **Buku Jurnal, Buku Dongeng (TTS) & Studio Suara:** Koleksi stiker & sketsa, fitur **Bacakan Cerita** (*Web Speech API* `id-ID` / `en-US`), serta rekam suara reaksi keluarga (*MediaRecorder + IndexedDB*).
- **Buku Mewarnai:** Warnai sketsa jurnal yang sudah terbuka dengan 12 warna pastel, kuas besar, *tap-to-fill*, dan simpan sebagai PNG.
- **Lemari Aksesori, Mode Foto Kenangan & Kemah Penjaga:** Hiasi karakter dengan hadiah tiap Arc, tata 8 suvenir utama di *Cozy Camp Hub*, dan unduh kartu pos atau **Sertifikat Penjaga Cilik (PNG)**.
- **Sentuh Ajaib (Mode Balita 1–3 Tahun):** Ketuk area kosong kanvas untuk memunculkan partikel bunga/bintang dan dentingan lembut tanpa mengganggu arah jalan.
- **Bedtime Timer (15 / 30 Menit) & Mode Bilingual (`ID / EN`):** Pengingat istirahat lembut dengan *Auto-Save* otomatis serta dukungan dwibahasa Indonesia/Inggris.
- **Pasang di HP (Install PWA):** Siap dipasang ke layar utama Android/Chrome maupun iOS/Safari.

---

## Ringkasan 8 Arc Cerita

| Arc | Judul Wilayah | Ringkasan |
| :--- | :--- | :--- |
| **Arc 1** | *The Secret of Whispering Woods* | Pintu pohon raksasa, jembatan bunga peri, desa pepohonan, & Sylvain |
| **Arc 2** | *The Mystery of Crystal Lake* | Pulau melayang, taman putri duyung, & *Crystal of Memories* |
| **Arc 3** | *The River of Lost Time* | Sungai waktu, rawa buaya ramah, Chronos, & *Heart of the River* |
| **Arc 4** | *The Whispering Caves* | Gua *glowworm*, kota kuno Dwarven, & Mural Ramalan 5 Penjaga |
| **Arc 5** | *The Kingdom of Forgotten Creatures* | Lembah naga, hutan unicorn, & anugerah **5 Pusaka Resmi** |
| **Arc 6** | *The Dark Forest of Shadows* | Hutan berkabut gelap, *Friendly Wisps*, & pertemuan pertama Shadow King |
| **Arc 7** | *The Secret of the First Light* | Pulau awan *Celestial Sanctuary* & rahasia asal-usul *The First Light* |
| **Arc 8** | *The Last Guardian* | *Grand Finale* penyembuhan Shadow King & penobatan *The Five Guardians* |

---

## Teknologi

- **Frontend:** Vite, Vanilla JavaScript (ES Modules), HTML5 Canvas 2D
- **Audio & Media:** Web Audio API (BGM dinamis & SFX), Web Speech API (TTS), MediaRecorder API
- **Penyimpanan:** `localStorage` (3 Slot Auto-Save & pengaturan) & `IndexedDB` (rekaman Studio Suara)
- **Deployment:** PWA (`manifest.json` + Service Worker) & GitHub Pages via GitHub Actions

---

## Menjalankan di Lokal

```bash
npm install
npm run dev
