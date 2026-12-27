# Changelog — The Enchanted Wilds

Semua perubahan penting pada proyek **The Enchanted Wilds** dicatat di dokumen ini.

---

## [1.1.0] — Ekspansi Arc 3: *The River of Lost Time*

### Fitur & Konten Baru
- **`src/data/arc-03.json`** — 5 lokasi terhubung dengan mekanik aliran waktu: *The Singing River*, *Crocodile Marsh*, *The Waterfall of Secrets* (air terjun mengalir ke atas), *Timebend Canyon*, dan *The Lost Village*.
- **9 Tahap & Teka-Teki Kolaborasi 5 Karakter:** Batu Jam Kuno & Perahu Daun beku (Aisy + Kana), 3 Buaya Rawa ramah (Mikayla + Fatima), gelombang waktu cepat & tirai air terjun rahasia (Salma + Mikayla + Kana), misi sampingan **3 Burung Jam Pasir** (Aisy + Kana + Fatima + Mikayla), Mini Boss **Tide Golem** (siklus 3×), Main Boss **Ujian Chronos & 4 Jam Pasir Penjaga** untuk memulihkan **Heart of the River**, Kemah Senja, serta *cliffhanger* menuju **Arc 4: The Whispering Caves**.
- **Color Scripting Biru Nila & Emas Senja (`EnvironmentArt.js`, `Renderer.js`):** Palet `#2B3A67`, `#E8A85A`, dan pirus berkilau, debu jam pasir melayang, sinar senja diagonal, halo lentera amber, prop `hourglass_spire`, `time_lantern`, `upward_waterfall`, `ancient_house`, `clock_stone`, `leaf_boat`, dan `hourglass_pillar`.
- **Audio Baru (`AudioManager.js`):** BGM `time_river` dan `time_boss` (petikan harpa & dentingan jam kristal lembut).
- **Koleksi Baru & Integrasi Peta:** 5 stiker baru (*Buaya Rawa Ramah*, *Hourglass Bird*, *Tide Golem*, *Chronos*, *Heart of the River*) + 5 sketsa pemandangan baru (total **14 Stiker** & **15 Sketsa**), penanda **Arc 3 Playable** di Peta 8 Arc, tombol **`⏳ Lanjut ke Arc 3: River of Lost Time`** dari penutup Arc 2, dan *Auto-Save* lintas Arc.

---

## [1.0.0] — Rilis Perdana (Arc 1 & Arc 2)

### Core Engine & Arsitektur Modular
- **`src/engine/GameEngine.js`** — Loop 60 FPS dengan *delta time*, kamera halus, manajemen state multi-Arc, kolisi, transisi antar zona, *Anti-Game Over* (terpental lucu 2 detik + pemulihan otomatis), *Smart Hint*, dan kelinci Pip otomatis membantu setelah 15 detik diam.
- **`src/engine/PartySystem.js`** — Formasi *Party Follow* 5 karakter, *Switch 1-Tap* dengan efek kilau, kedip mata natural, animasi *squash-and-stretch*, dan debu langkah kaki.
- **`src/engine/EnvironmentArt.js` & `src/engine/Renderer.js`** — Gaya *Hand-Drawn Storybook* terinspirasi *Ogu and the Secret Forest* dengan *baked offscreen watercolor terrain*, *sunbeams*, rumput bergoyang interaktif, kupu-kupu, kunang-kunang/kelopak bunga, halo lentera (*additive glow*), bingkai daun sudut layar, dan *outline* cokelat hangat `#3E2C27` tebal `2.5px`.
- **`src/engine/CharacterArt.js`** — Sprite chibi 1:2,5 (4 arah + idle/walk/power/bounce), potret dialog tajam 256×256 px (4 ekspresi: *Senang*, *Kaget*, *Penasaran*, *Tegas*), serta ilustrasi stiker & NPC.
- **`src/engine/DialogueSystem.js`** — Kotak dialog buku dongeng semi-transparan dengan efek ketik lembut, gaya khusus narator (`Kisah Hutan`), dan *tap-to-advance*.
- **`src/engine/SaveManager.js`** — *Auto-Save* progres lintas Arc, quest, stiker, sketsa, kartu bab, serta pengaturan volume ke `localStorage`.
- **`src/ui/TouchControls.js` & `src/styles/main.css`** — Kontrol adaptif HP *landscape* (640px–900px), tablet, dan desktop dengan *safe-area*: *floating virtual joystick*, *tap-to-move*, keyboard `WASD`/Arrow + `1–5` + `Space`/`E`, bar 5 tombol *Switch* berbingkai warna karakter, banner *Quest*, Buku Jurnal 3 Tab (`Stiker`, `Sketsa`, `Peta 8 Arc`), Pause, Mute, dan panduan putar layar saat *portrait*.
- **PWA Siap Deploy** — `public/manifest.json`, `public/sw.js` (terisolasi aman untuk subpath GitHub Pages), ikon SVG 192/512, dan workflow otomatis `.github/workflows/deploy.yml`.

### 5 Karakter Utama (Character Bible)
- **Aisy (8 th, 100%)** — *Clever Pathfinder*, kerudung ungu plum + pin bintang emas, jubah biru malam, tas selempang kulit cokelat. **Enchanted Compass** (*Pathfinder's Insight*).
- **Salma (7 th, 95%)** — *Brave Guardian*, kerudung biru teal lis emas, tunik krem, rompi teal tua, celana kulot pasir. **Guardian Staff** (*Courage Shield*).
- **Mikayla (4 th, 80%)** — *Little Heart*, rambut ikal + jepit aster kuning, gaun pink coral berkerah krem, celemek hijau muda, jalan memantul ceria. **Blooming Charm** (*Heart of Bloom*).
- **Fatima (2 th, 68%)** — *Little Nature Friend*, poni rata kuncir dua kuning, kaus lengan panjang kuning pastel, *overall* hijau mint. **Star Bell** (*Nature Whisper*).
- **Kana (1 th, 58%)** — *Hidden Light*, pipi *chubby*, romper peach + jubah mini putih, mengapung dikelilingi kunang-kunang. **Pendant of Light** (*Ancient Light* — mengusir kabut & memulihkan tim).
- **Warna Kulit Seragam:** `#FCE0C5`, bayangan `#F3C6A5`, rona pipi `#F7B2AD`, outline `#3E2C27`.

### Sistem Audio (`AudioManager.js` — Web Audio API)
- BGM prosedural dinamis dengan *crossfade* untuk **Title**, **Eksplorasi Hutan**, **Desa**, **Bos**, **Resolusi**, serta variasi khusus bernuansa air & kristal untuk **Crystal Lake** (`crystal_lake`, `crystal_boss`).
- SFX unik untuk *switch*, 5 *power*, langkah kaki, dialog, sketsa pemandangan, pita bab, stiker, pintu, angin, *bounce*, dan pemulihan.
- *Auto-unlock* pada sentuhan pertama + slider volume BGM/SFX terpisah dan tombol Mute.

### Arc 1: *The Secret of Whispering Woods* (`src/data/arc-01.json`)
- **Prolog Bergambar 3 Slide** & **Kartu Bab** (`BAB I`–`BAB V` + `EPILOG`).
- **5 Lokasi:** *The Forgotten Entrance*, *Whispering Woods*, *Fairy Meadow*, *The Old Tree Village*, *The Broken Bridge & Altar*.
- **9 Tahap Penuh:** Pip pembawa liontin & Pintu Pohon Raksasa, teka-teki 3 lorong (kompas & panah kuno emas Aisy), 3 teratai layu Peri Luma, angin duri & Akar Penjaga, misi sampingan **3 Anak Tupai** bersama Kakek Oki, Mini Boss **Bramble Boar** (siklus 3×), Main Boss **Altar 4 Pilar Segel Sylvain** (kolaborasi 5 anak), Kemah Antar-Arc, dan transisi ke Arc 2.
- **Koleksi Arc 1:** 5 Stiker (*Pip*, *Peri Luma*, *3 Anak Tupai*, *Bramble Boar*, *Sylvain*) & 5 Sketsa Pemandangan bergaya cat air.

### Arc 2: *The Mystery of Crystal Lake* (`src/data/arc-02.json`)
- **Color Scripting Baru:** Palet biru toska & perak cahaya bulan, sinar bulan diagonal, riak air berkilau, gelembung & kristal naik, serta halo lentera cyan lembut.
- **5 Lokasi:** *Moonlight Shore*, *The Floating Islands*, *Mermaid's Garden*, *The Sunken Palace*, *The Mirror Lake*.
- **9 Tahap Penuh:** Mercusuar Bulan & jembatan kristal bersama Marina, jembatan bintang di Pulau Melayang, 3 teratai karang & misi sampingan **3 Ikan Cahaya** bersama Ratu Coralina, arus gelap & Kerang Penjaga, Mini Boss **Penyu Arus Kuno** (siklus 3×), Main Boss **Crystal of Memories** (4 Cermin Kenangan), Kemah Bulan, dan *cliffhanger* menuju **Arc 3: The River of Lost Time**.
- **Koleksi Arc 2 & Integrasi Peta:** 4 Stiker baru (*Putri Duyung Marina*, *3 Ikan Cahaya*, *Penyu Arus Kuno*, *Crystal of Memories*), 5 Sketsa baru (total 9 Stiker & 10 Sketsa), penanda Arc 1 & Arc 2 **Playable** di **Peta 8 Arc**, serta tombol **`🌊 Lanjut ke Arc 2: Crystal Lake`** di penutup Arc 1 dengan *Auto-Save* aman.
