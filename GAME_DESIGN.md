# GAME DESIGN DOCUMENT (GDD) — THE ENCHANTED WILDS

Dokumen ini adalah **Single Source of Truth** untuk pengembangan game **The Enchanted Wilds** di Antigravity. Setiap penambahan fitur, aset, atau Arc baru WAJIB mematuhi aturan visual, karakter, mekanik, dan arsitektur di dalam dokumen ini.

---

## 1. Ringkasan Proyek & Spesifikasi Teknis

* **Judul:** The Enchanted Wilds
* **Genre:** 2D Top-Down Adventure & Puzzle (Ramah Anak usia 1–8 tahun & Keluarga)
* **Platform:** PWA (*Progressive Web App*) untuk HP, Tablet (orientasi *landscape* 16:9 adaptif dengan *safe-area*), dan Desktop.
* **Tech Stack:** Vite + Vanilla JavaScript (ES Modules) + HTML5 Canvas 2D + Web Audio API + `localStorage` (*Auto-Save*).
* **Target Performa:** 60 FPS stabil di browser HP/tablet, ringan, dan bisa diinstal (*Add to Home Screen*).
* **Bahasa:** Bahasa Indonesia yang hangat, ceria, dan mudah dibaca anak.

---

## 2. Arah Visual (*Art Direction*)

* **Gaya Utama:** **2D Hand-Drawn Storybook** (nuansa ilustrasi buku dongeng dengan latar belakang hangat bergaya cat air, efek *sunbeams*, dan partikel kunang-kunang/kelopak bunga).
* **Keterbacaan Layar HP (6 inci):** Karakter dan objek interaktif WAJIB menggunakan garis tepi (*outline*) cokelat hangat **`#3E2C27`** (tebal `2.5px`, bukan hitam pekat) agar menonjol jelas dari latar belakang.
* **Proporsi Karakter:** Chibi **1:2,5** (kepala lebih besar agar ekspresi wajah, poni, dan kerudung tetap tajam di layar kecil).
* **Warna Kulit Seragam (WAJIB UNTUK SEMUA 5 KARAKTER):**
  * Warna Kulit Utama: `#FCE0C5` (krem cerah hangat / kuning langsat)
  * Bayangan Kulit Halus: `#F3C6A5`
  * Rona Pipi (*Blush*): `#F7B2AD`

---

## 3. Character Bible (5 Karakter Utama)

Kelima anak **selalu berjalan bersama dalam 1 rombongan (*Party Follow*)**. Pemain mengendalikan 1 pemimpin (*leader*) di depan, sementara 4 karakter lainnya otomatis berbaris mengikuti di belakang. Pemain bisa mengganti pemimpin kapan saja dengan **Switch 1-Tap**.

| Karakter & Peran | Usia & Skala | Detail Rambut, Kerudung & Pakaian | Item & Power Unik | Fungsi Gameplay (Tombol Power) |
| :--- | :--- | :--- | :--- | :--- |
| **Aisy**<br>*Clever Pathfinder* | **8 tahun**<br>(Skala 100%) | Rambut ikal rapi dalam *inner*, kerudung ungu plum (`#6D597A`) + pin bintang emas, jubah bahu biru malam (`#355070`), tunik putih gading (`#FAF9F6`), tas selempang kulit cokelat. | **Enchanted Compass**<br>*Pathfinder's Insight* | Memunculkan jejak cahaya emas tersembunyi, jembatan tak kasat mata, dan menerjemahkan simbol kuno. |
| **Salma**<br>*Brave Guardian* | **7 tahun**<br>(Skala 95%) | Rambut ikal rapi dalam *inner*, kerudung biru teal (`#2A9D8F`) lis emas menutup dada, tunik krem (`#F4F1DE`), rompi biru teal tua, celana kulot pasir. | **Guardian Staff**<br>*Courage Shield* | Membuka kubah perisai biru-emas untuk menahan angin duri/serangan bayangan dan mendorong rintangan berat. |
| **Mikayla**<br>*Little Heart* | **4 tahun**<br>(Skala 80%, jalan memantul ceria) | Rambut ikal mengembang sebahu + jepit bunga aster kuning, gaun pink coral (`#F28482`) kerah bulat krem, celemek pendek hijau daun muda (`#84A59D`). | **Blooming Charm**<br>*Heart of Bloom* | Menumbuhkan bunga/tanaman layu menjadi jembatan/pijakan dan menenangkan makhluk yang takut/marah. |
| **Fatima**<br>*Little Nature Friend* | **2 tahun**<br>(Skala 68%) | Rambut lurus hitam-cokelat dengan **poni rata**, dikuncir 2 kecil dengan karet kuning, *overall* hijau mint (`#52B788`), kaus lengan panjang kuning pastel (`#FFE66D`). | **Star Bell**<br>*Nature Whisper* | Berbicara dengan hewan/tumbuhan, memanggil hewan pembawa benda, dan membangunkan akar pohon penjaga. |
| **Kana**<br>*Hidden Light* | **1 tahun**<br>(Skala 58%, pipi *chubby*) | Rambut ikal pendek halus ala bayi, *romper* peach (`#FFB5A7`), jubah mini putih tipis. **Khusus Kana:** mengapung ringan dikelilingi kunang-kunang cahaya saat di barisan. | **Pendant of Light**<br>*Ancient Light* | Memancarkan gelombang cahaya emas untuk mengusir kabut bayangan ungu, menyalakan kristal kuno, dan memulihkan tim. |

### Spesifikasi Aset Karakter
* **Sprite Peta (*Overworld*):** Kanvas 64x64 px (render 2x tajam), 4 arah (atas, bawah, kiri, kanan), animasi `Idle (2 frame)`, `Walk (4 frame)`, `Power (3 frame)`.
* **Potret Dialog:** Kanvas 256x256 px dengan **4 ekspresi wajib**: `[Senang]`, `[Kaget]`, `[Penasaran]`, `[Tegas]`.
* **Ikon Bar Switch:** Lingkaran 56x56 px dengan bingkai sesuai warna utama karakter + efek *glow* untuk *Smart Hint*.

---

## 4. Mekanik Ramah Anak, UI & Sistem Audio

### Kontrol & UI (Adaptif HP 6 inci & Tablet)
* **Kiri Bawah:** *Floating Virtual Joystick* + dukungan *Tap-to-Move* (serta keyboard WASD/Arrow untuk Desktop).
* **Kiri Atas:** Bar **5 Potret Bulat Switch 1-Tap** berjejer rapi.
* **Kanan Bawah:** 2 tombol besar semi-transparan (**Tombol Aksi/Bicara** & **Tombol Power**).
* **Kanan Atas:** Banner *Quest* singkat + tombol **Pause**, **Mute/Unmute**, dan **Buku Stiker / Jurnal**.
* **Kotak Dialog:** Semi-transparan di bawah layar dengan potret besar ekspresif dan efek ketik teks lembut.

### Fitur Ramah Anak
1. **Anti-Game Over:** Tidak ada darah/HP habis. Jika terkena angin gelap atau hentakan bos, karakter hanya terpental lucu 2 detik lalu otomatis pulih oleh cahaya Kana/Mikayla.
2. **Smart Hint Otomatis:** Saat mendekati rintangan teka-teki, bingkai potret karakter yang cocok berkilau halus. Jika pemain diam 15–20 detik, kelinci putih **Pip** melompat mendekat dan memunculkan balon ikon petunjuk.
3. **Buku Stiker (*Scrapbook*) & Jurnal Sketsa:** Koleksi stiker makhluk/teman yang ditemui (Pip, Luma, 3 Anak Tupai, Bramble Boar, Sylvain), sketsa pemandangan bergaya cat air, dan Peta 8 Wilayah.
4. **Kemah Antar-Arc (*Cozy Interlude*):** Adegan istirahat singkat di akhir setiap Arc sebagai penanda *Auto-Save* dan momen kedekatan 5 anak.

### Sistem Audio (`AudioManager.js` — Web Audio API)
* **BGM Dinamis (*Crossfade*):** Eksplorasi, Desa, Momen Bos, dan Resolusi.
* **SFX Unik:** *Sparkle chime* saat *switch*, dengung kristal perisai Salma, *shimmer* kompas Aisy, dentingan *Star Bell* Fatima, gelombang cahaya Kana, bunyi *pop-bloom* Mikayla, langkah kaki, ketikan dialog, sketsa, dan *fanfare* stiker.
* **Auto-Unlock:** Mesin audio otomatis aktif saat sentuhan pertama (tombol "Mulai Petualangan"), dilengkapi tombol *Mute* cepat dan slider volume BGM/SFX terpisah.

---

## 5. Master Storyline — 8 Arc (40 Lokasi)

| Arc | Judul & Wilayah | Palet Warna (*Color Scripting*) | Fokus Cerita & Tujuan Utama |
| :--- | :--- | :--- | :--- |
| **Arc 1** | **The Secret of Whispering Woods** | Hijau zamrud hangat, *sunbeams*, kayu desa | Masuk ke dunia ajaib, menemukan 5 item, membebaskan **Sylvain (Guardian of the Woods)**. |
| **Arc 2** | **Crystal Lake** | Biru toska, cahaya bulan perak, kristal air | Mencari **Crystal of Memories** di danau kristal untuk mengungkap asal kegelapan. |
| **Arc 3** | **River of Lost Time** | Biru nila, emas senja, partikel jam pasir | Menyeberangi sungai waktu dan memecahkan teka-teki masa lalu hutan. |
| **Arc 4** | **Whispering Caves** | Ungu gelap, biru neon *glowworm*, dinding kristal | Menjelajahi gua bercahaya dan menyalakan kembali kristal penjaga bawah tanah. |
| **Arc 5** | **Land of Forgotten Creatures** | Pastel fantasi cerah, awan pink, pohon emas | Menolong makhluk terlupakan dan membuka **Upgrade 5 Pusaka** (*Shield of Courage*, *Compass of Wisdom*, *Star Bell*, *Pendant of Light*, *Blooming Charm*). |
| **Arc 6** | **The Dark Forest** | Abu-abu kebiruan, ungu kelam (*spooky* ringan) | Menembus hutan bayangan dengan liontin Kana sebagai sumber penerangan utama. |
| **Arc 7** | **Celestial Sanctuary** | Putih awan, biru langit cerah, bintang emas | Mencapai kuil langit untuk mengumpulkan kekuatan terakhir sebelum menuju jantung hutan. |
| **Arc 8** | **Heart of the Forest** | Transisi bayangan gelap → ledakan cahaya emas & hijau muda | Menghadapi dan memulihkan hati **Shadow King** dengan kolaborasi 5 anak, lalu membuka pintu pulang. |

---

## 6. Checklist Progres Pengembangan

- [x] **Fase 1 (Fondasi):** Setup Vite PWA, `GameEngine`, `PartySystem` (5 anak), `Renderer`, `CharacterArt`, `EnvironmentArt`, `AudioManager`, `TouchControls`, `SaveManager`.
- [x] **Fase 2 (Arc 1 Playable):** Implementasi penuh `arc-01.json` (5 lokasi, 9 tahap, 5 teka-teki power, Mini Boss, Main Boss, Buku Jurnal 3 Tab, Prolog 3 Slide, Kartu Bab, Kemah Antar-Arc).
- [x] **Fase 3 (Polish HP/Tablet):** Pengujian layar *landscape* 640px–1280px, penyesuaian ukuran tombol & bingkai warna switch bar, potret 256×256, dan keseimbangan volume BGM/SFX.
- [x] **Fase 4 (Ekspansi — Full 8 Arcs Complete!):** Penambahan `arc-02.json` (*Crystal Lake*), `arc-03.json` (*River of Lost Time*), `arc-04.json` (*Whispering Caves*), `arc-05.json` (*The Kingdom of Forgotten Creatures* + Sistem 5 Pusaka), `arc-06.json` (*The Dark Forest of Shadows*), `arc-07.json` (*Celestial Sanctuary*), dan `arc-08.json` (*The Last Guardian — Heart of the Forest* & Epilog *"TO BE CONTINUED"*). Seluruh 8 Arc kini dapat dimainkan & dipilih ulang dari Peta 8 Wilayah!

---

## 7. Fitur Family Deluxe Edition (v2.1)

Pembaruan v2.1 menambahkan penguncian progres berurutan dan 5 fitur interaktif keluarga tanpa merusak Core Engine maupun kompatibilitas *Auto-Save*:

1. **Strict Sequential Arc Lock:** Pemain baru hanya dapat memulai dari Arc 1. Arc 2–8 terkunci (ikon gembok & warna redup di Peta 8 Wilayah serta diblokir di `GameEngine.startArc()`). Arc berikutnya baru terbuka setelah seluruh 9 tahap Arc sebelumnya selesai. Replay tetap bebas untuk seluruh Arc yang sudah terbuka.
2. **Mode Buku Dongeng + "Bacakan Cerita" (TTS):** Tab `📚 Dongeng` di Buku Jurnal menampilkan kisah bergambar tiap Arc yang sudah selesai, lengkap dengan pembacaan otomatis `speechSynthesis` (`id-ID`, kecepatan `0.9x`), sorotan paragraf aktif, serta tombol Jeda/Lanjut dan Berhenti.
3. **Studio Suara Keluarga (Custom Voiceover):** Menu `🎙️ Suara` (tersedia di Buku Jurnal & Pause) menggunakan `MediaRecorder API` + `IndexedDB` untuk merekam suara reaksi singkat (maks. 4,5 detik) per karakter (Rekam, Putar Ulang, Hapus). Rekaman otomatis diputar saat *Switch 1-Tap* atau saat karakter mulai berbicara di dialog.
4. **Lemari Kostum & Aksesori (7 Reward):** Tab `👗 Aksesori` membuka aksesori kosmetik secara berurutan (Pin Bunga Hutan, Jepit Kerang Kristal, Pita Pasir Emas, Lentera Mini Gua, Sayap Peri Mini, Bintang Cahaya Emas, Mahkota The Five Guardians) yang langsung tampil pada sprite Overworld 4 arah dan Potret Dialog.
5. **Mode Foto Kenangan (Storybook Photo Mode):** Tombol kamera `📷` di HUD dan Kemah Penjaga menyembunyikan seluruh kontrol UI, menampilkan pilihan pose (`Senang`, `Kaget`, `Penasaran`, `Tegas`) & bingkai kartu pos `"The Enchanted Wilds"`, serta menyimpan foto sebagai file **PNG**.
6. **Dekorasi Kemah Penjaga (Cozy Camp Hub):** Dapat diakses dari Layar Judul, Pause, atau Peta 8 Wilayah. Menampilkan 8 suvenir utama dari Arc yang sudah tamat (dapat digeser / *drag & tap-to-place*) bersama hewan-hewan teman yang berkunjung dan berjalan santai di sekitar api unggun.

---

## 8. Fitur Ultimate Family Edition (v2.2)

1. **3 Slot Profil Keluarga & Ekspor/Impor JSON:** Slot 1, 2, dan 3 independen di Layar Judul (migrasi otomatis *save* v2.1 ke Slot 1), lengkap dengan tombol **Ekspor (.json)** dan **Impor (.json)** di menu Pengaturan untuk cadangan atau pindah perangkat.
2. **Personalisasi 5 Penjaga (Nama Kustom & 4 Warna Pastel):** Ubah nama (maks. 12 karakter, tersinkron lewat `getCharacterName()` & `replaceCharacterNames()` di seluruh dialog, HUD, Dongeng/TTS, Mode Foto, Epilog, & Sertifikat) serta pilih 4 palet warna pastel baju/kerudung per karakter tanpa mengubah kulit `#FCE0C5` & outline `#3E2C27`.
3. **Sertifikat Penjaga Cilik (PNG):** Kanvas sertifikat berbingkai emas (`1200×840`) yang mencantumkan 5 nama kustom, potret sesuai warna baju & aksesori aktif, serta tanggal tamat Arc 8.
4. **Bedtime Timer (Ramah Orang Tua):** Opsi `Mati` / `15m` / `30m` dengan indikator waktu mungil di HUD dan layar istirahat lembut bersama kelinci Pip + tombol `+15 Menit (Orang Tua)`.
5. **Sentuh Ajaib (Mode Balita 1–3 Th):** Toggle aktif/nonaktif untuk efek kelopak, bintang, & dentingan lembut di setiap sentuhan area kosong kanvas.
6. **Buku Mewarnai dari Sketsa Jurnal:** Setiap sketsa yang sudah terbuka (dari 40 sketsa) memiliki tombol **Warnai** (12 warna pastel, *Kuas*, *Isi/Flood-fill*, *Undo*, *Reset*, & **Simpan PNG**).
7. **Mode Bilingual (`ID / EN`) + TTS:** Sakelar bahasa di Layar Judul & Pengaturan yang langsung menyinkronkan label UI, Buku Dongeng, dan `speechSynthesis` (`id-ID` / `en-US`).
8. **Tombol "Pasang di HP" (Install PWA):** Memicu `beforeinstallprompt` di Android/Chrome atau menampilkan panduan 2 langkah di iOS/Safari; otomatis tersembunyi jika sudah berjalan sebagai PWA *standalone*.
