# Changelog — The Enchanted Wilds

Semua perubahan penting pada proyek **The Enchanted Wilds** dicatat di dokumen ini.

---

## [2.2.0] — Ultimate Family Edition

### Fitur Personalisasi & Keluarga Baru
- **3 Slot Profil Keluarga & Backup JSON (`SaveManager.js`, `VoiceStudio.js`, `TouchControls.js`):** Mendukung **Slot 1, Slot 2, Slot 3** independen di Layar Judul (migrasi otomatis *save* v2.1 ke Slot 1) dengan pemisahan rekaman suara *IndexedDB* per slot, serta tombol **Ekspor (.json)** dan **Impor (.json)** di menu Pengaturan.
- **Ubah Nama & 4 Palet Warna Pastel 5 Penjaga (`src/data/customization.js`, `CharacterArt.js`, `DialogueSystem.js`, `TouchControls.js`):** Modal **Personalisasi 5 Penjaga** (diakses dari Layar Judul, Lemari Aksesori, & Pause) untuk mengganti nama (maks. 12 huruf + *Reset ke Nama Asli*) yang tersinkron di seluruh game, serta 4 pilihan warna baju/kerudung pastel per karakter (tetap menjaga kulit `#FCE0C5` & outline `#3E2C27`).
- **Sertifikat Penjaga Cilik PNG (`src/engine/CertificateArt.js`):** Setelah menamatkan Arc 8 (tersedia di Layar Ending, Layar Judul, & Peta), pemain dapat mengunduh sertifikat emas `1200×840` PNG berisi 5 nama kustom, potret sesuai warna baju & aksesori aktif, dan tanggal tamat.
- **Bedtime Timer Ramah Orang Tua (`GameEngine.js`, `TouchControls.js`):** Pilihan timer `Mati` / `15 Menit` / `30 Menit` dengan indikator waktu kecil di sudut HUD; otomatis *Auto-Save* & menampilkan layar istirahat lembut bersama kelinci Pip saat waktu habis (plus opsi `+15 Menit`).
- **Sentuh Ajaib / Mode Balita 1–3 Tahun (`Renderer.js`, `AudioManager.js`, `GameEngine.js`):** Toggle *Sentuh Ajaib* (default: Aktif) yang memunculkan letupan partikel pastel ceria + dentingan lembut `magic_touch` saat mengetuk area kosong kanvas tanpa mengganggu arah jalan.
- **Buku Mewarnai dari Sketsa Jurnal (`src/ui/ColoringBook.js`):** Setiap sketsa terbuka di tab **`🎨 Sketsa`** memiliki tombol **Warnai** dengan 12 warna pastel, *Kuas* besar lembut, *Isi (tap-to-fill)*, *Undo*, *Reset*, dan unduhan PNG.
- **Mode Bilingual `ID / EN` + TTS (`src/data/i18n.js`, `TouchControls.js`):** Sakelar bahasa `ID / EN` di Layar Judul & Pengaturan yang otomatis menyesuaikan label UI, **Buku Dongeng**, dan suara `speechSynthesis` (`id-ID` / `en-US`).
- **Tombol "Pasang di HP" (Install PWA) (`src/main.js`, `TouchControls.js`):** Mendukung `beforeinstallprompt` untuk instalasi langsung di Android/Chrome, panduan 2 langkah di iOS/Safari, dan otomatis sembunyi saat sudah mode *standalone*.

---

## [2.1.0] — Family Deluxe Edition

### Fitur Baru & Peningkatan Keluarga
- **Strict Sequential Arc Lock (`SaveManager.js`, `GameEngine.js`, `EnvironmentArt.js`, `TouchControls.js`):** Pemain baru hanya membuka **Arc 1**. Arc 2–8 terkunci rapat dengan ikon gembok di Peta 8 Wilayah dan penjagaan langsung di `GameEngine.startArc()`. Arc N baru otomatis terbuka setelah seluruh 9 tahap pada Arc N-1 diselesaikan dan disimpan di `localStorage` (`unlockedArcs` & `completedArcs`). Tetap mendukung migrasi aman *Auto-Save* lama dan *replay* bebas untuk Arc yang sudah terbuka.
- **Mode Buku Dongeng + "Bacakan Cerita" TTS (`src/data/family-features.js`, `TouchControls.js`):** Tab baru **`📚 Dongeng`** di Buku Jurnal menyajikan kisah bergambar tiap Arc yang sudah selesai, lengkap dengan Web Speech API (`speechSynthesis`, `id-ID`, kecepatan ramah anak `0.9x`), sorotan paragraf aktif, serta tombol **Bacakan Cerita**, **Jeda/Lanjut**, dan **Berhenti**.
- **Studio Suara Keluarga (`src/engine/VoiceStudio.js`, `DialogueSystem.js`, `GameEngine.js`, `TouchControls.js`):** Tab **`🎙️ Suara`** (juga tersedia dari menu **Pause**) memakai `MediaRecorder API` + `IndexedDB` agar orang tua/anak-anak dapat merekam suara reaksi singkat (maks. 4,5 detik) untuk Aisy, Salma, Mikayla, Fatima, dan Kana (**Rekam**, **Putar Ulang**, **Hapus**). Rekaman otomatis diputar saat *Switch 1-Tap* maupun awal dialog karakter.
- **Lemari Kostum & Aksesori (`CharacterArt.js`, `TouchControls.js`):** Tab **`👗 Aksesori`** dengan 7 aksesori kosmetik yang terbuka otomatis sesuai progres Arc (*Pin Bunga Hutan*, *Jepit Kerang Kristal*, *Pita Pasir Emas*, *Lentera Mini Gua*, *Sayap Peri Mini*, *Bintang Cahaya Emas*, dan *Mahkota The Five Guardians*). Aksesori langsung tampil di sprite *Overworld* 4 arah, potret dialog, dan bar *Switch* dengan tetap mempertahankan outline `#3E2C27` dan kulit `#FCE0C5`.
- **Mode Foto Kenangan (`Renderer.js`, `GameEngine.js`, `TouchControls.js`, `AudioManager.js`):** Tombol kamera **`📷`** di HUD dan Kemah Penjaga menyembunyikan seluruh kontrol UI, menghadirkan pilihan ekspresi/pose 5 karakter (`Senang`, `Kaget`, `Penasaran`, `Tegas`) serta pilihan bingkai kartu pos ***"The Enchanted Wilds"*** (*Dongeng*, *Emas*, *Polos*), efek kilatan + SFX *shutter*, dan unduhan langsung file **PNG**.
- **Dekorasi Kemah Penjaga / Cozy Camp Hub (`src/data/family-features.js`, `EnvironmentArt.js`, `Renderer.js`, `GameEngine.js`, `TouchControls.js`):** Area kemah santai yang dapat dikunjungi kapan saja dari Layar Judul, Pause, maupun Peta 8 Wilayah. Menampilkan **8 suvenir utama** dari Arc yang sudah tamat yang dapat digeser (*drag & tap-to-place*) serta dirapikan kembali, ditemani hewan-hewan teman (*Pip*, *Luma*, *Tupai*, *Ikan Cahaya*, *Burung Jam*, *Crystal Sprite*, *Bayi Naga*, *Friendly Wisp*, *Starling*, hingga *Sylvain*) yang berjalan santai di sekitar api unggun.

---

## [2.0.0] — Grand Finale: Arc 8 *The Last Guardian* (Full 8 Arcs Complete)

### Fitur & Konten Baru
- **`src/data/arc-08.json`** — Babak pamungkas 5 lokasi terhubung yang menuntaskan saga 8 Arc: *Whispering Woods (Meredup)*, *The Ancient Gathering*, *The Last Gate*, *Heart of the Forest*, dan *The First Light Chamber*.
- **9 Tahap & Momen Pamungkas 5 Karakter (dengan 5 Pusaka Aktif):**
  - Usir kabut redup di titik awal hutan (Kana), lalu satukan **3 Kelompok Sekutu Hutan** (Pip/Luma/Sylvain/Oki, Chronos/Crystal Sprites, Raja Elf/Ratu Peri/Elder Lumina) di *The Ancient Gathering*.
  - Tahan angin bayangan & mekarkan 3 pijakan jembatan di *The Last Gate* (bebas *softlock* dengan `_resolveSteppingRiverCollision`), lalu buka Gerbang Terakhir (Aisy + Kana).
  - Mini Boss **Shadow Tempest** di *Heart of the Forest* (siklus 3×: Salma *Shield of Courage* → Fatima *Star Bell* / Mikayla *Blooming Charm* → Kana *Pendant of Light*).
  - Main Boss **Penyembuhan Shadow King** di *The First Light Chamber* (**5 Fase Kolaborasi Penuh, Anti-Game Over**): (1) Salma menahan 2 gelombang bayangan, (2) Aisy membaca & mengaktifkan **4 Segel Memori**, (3) Fatima memanggil kunang-kunang kehidupan dengan *Star Bell*, (4) Mikayla menenangkan hati Shadow King dengan *Blooming Charm*, (5) Kana memancarkan *Ancient Light* penuh untuk menyembuhkan & memulihkan **Penjaga Pertama**.
- **Color Scripting Dinamis (`EnvironmentArt.js`, `Renderer.js`):** Berubah dramatis dari bayangan ungu-abu kelam menjadi ledakan cahaya emas hangat (`#FFD166`) dan hijau kehidupan (`#70E088`) begitu Shadow King pulih, dilengkapi *mother_tree*, *golden_portal_gate*, *finale_lantern*, `drawMemorySeal`, dan `drawReturnTreeDoor`.
- **Audio Final (`AudioManager.js`):** 2 BGM baru — `finale_climax` (klimaks megah-heroik ramah anak untuk *Heart of the Forest* & *First Light Chamber*) dan `finale_victory` (kemenangan & epilog hangat).
- **Penobatan, Epilog `"TO BE CONTINUED"` & Kredit (`TouchControls.js`, `main.css`):** Layar Grand Finale dengan potret 5 Penjaga, statistik **Stiker X/35 • Sketsa Y/40 • 8/8 Arc • 5 Pusaka Emas**, kalimat *"Petualangan kalian belum berakhir... — TO BE CONTINUED —"*, ucapan terima kasih/kredit, dan tombol **Pilih Ulang Arc**.
- **Full 8 Arcs Complete & Replay:** Seluruh 8 Arc (Arc 1–8) kini berstatus **`Playable`** di Peta 8 Wilayah dengan fitur pilih ulang kapan saja; 4 stiker final (*Para Sekutu Hutan*, *Pohon Induk Heart of the Forest*, *Penjaga Pertama yang Pulih*, *Mahkota The Five Guardians*) & 5 sketsa final (total **35 Stiker** & **40 Sketsa**); *Auto-Save* menyimpan status tamat (`sagaCompleted`); tombol **`🌟 Lanjut ke Arc 8: The Last Guardian`** dari penutup Arc 7; serta badge Title Screen **`FULL 8 ARCS COMPLETE — STORYLINE EDITION`**.

---

## [1.5.0] — Ekspansi Arc 7: *The Secret of the First Light* (*Celestial Sanctuary*)

### Fitur & Konten Baru
- **`src/data/arc-07.json`** — 5 lokasi pulau langit yang saling terhubung: *Sky Islands*, *Temple of the First Light*, *The Garden of Stars*, *The Hall of Creation*, dan *The Celestial Gate*.
- **9 Tahap & Teka-Teki 5 Karakter (dengan 5 Pusaka Aktif):** Tahan angin langit & panggil 3 awan hidup (Salma + Fatima, bebas *softlock*), temui **Elder Lumina** & nyalakan 2 Obor Cahaya Pertama (Kana), baca rasi bintang & mekarkan 3 bunga bintang (Aisy + Kana + Mikayla, bebas *softlock*), nyalakan **3 Kristal Sejarah** & tolong **3 Starlings** (Aisy + Fatima + Kana), Mini Boss **Starlight Sentinel** (siklus 3×), Main Boss **Ujian Gerbang Langit — 5 Segel Cahaya Pertama**, pengungkapan kebenaran Penjaga Pertama (*Shadow King bisa disembuhkan*), Kemah Awan, dan *cliffhanger* menuju babak terakhir **Arc 8: *The Last Guardian* (*Heart of the Forest*)**.
- **Color Scripting Pulau Langit (`EnvironmentArt.js`, `Renderer.js`):** Palet putih awan, biru langit cerah (`#7CC6F2`), dan emas bintang (`#FFE066`), partikel bintang & awan halus, sinar emas cerah, serta prop baru (`cloud_pillar`, `star_tree`, `sky_arch`, `celestial_lantern`, `drawFirstLightTorch`, `drawHistoryCrystal`, `drawStarPillar`).
- **Audio Baru (`AudioManager.js`):** BGM `celestial_sky` & `celestial_boss` bernuansa harpa dan lonceng emas di atas awan.
- **Koleksi Baru & Integrasi Peta:** 4 stiker baru (*Elder Lumina*, *Starling*, *Starlight Sentinel*, *Cermin Cahaya Pertama*) + 5 sketsa pemandangan baru (total **31 Stiker** & **35 Sketsa**), penanda **Arc 7 Playable** di Peta 8 Arc, tombol **`☁️ Lanjut ke Arc 7: Celestial Sanctuary`** dari penutup Arc 6, dan *Auto-Save* lintas Arc.

---

## [1.4.0] — Ekspansi Arc 6: *The Dark Forest of Shadows*

### Fitur & Konten Baru
- **`src/data/arc-06.json`** — 5 lokasi bernuansa *spooky-cute* (gelap-misterius namun tetap ramah anak): *The Blackwood Forest*, *The Valley of Lost Souls*, *The Silent Swamp*, *The Forgotten Graveyard*, dan *Shadow King's Castle*.
- **9 Tahap & Teka-Teki 5 Karakter (dengan 5 Pusaka Aktif):** Usir 2 kabut pekat (Kana), tenangkan & sapa **3 Friendly Wisps** (Mikayla + Fatima), tahan Shadow Wisps & mekarkan 3 pijakan akar bunga rawa di *Silent Swamp* (Salma + Kana + Mikayla, bebas *softlock*), nyalakan **3 Lentera Kenangan** & sapa **Gagak Penjaga** (Aisy + Kana + Mikayla + Fatima), Mini Boss **Shadow Knight** (siklus 3×), serta pertemuan pertama dengan **Shadow King** (*Scripted Survival & Shield Escape* — 3 siklus bertahan, Anti-Game Over, pengungkapan kunci Gerbang Terakhir pada Liontin Kana), Kemah Pelarian, dan *cliffhanger* menuju **Arc 7: *The Secret of the First Light* (*Celestial Sanctuary*)**.
- **Penerangan Liontin Kana & Color Scripting (`EnvironmentArt.js`, `Renderer.js`):** Palet abu-abu kebiruan (`#2C3545`), ungu kelam (`#3B2E58`), dan kontras emas hangat (`#FFD166`), efek lingkaran cahaya dinamis yang mengikuti *leader* (melebar saat Kana memancarkan *Ancient Light*), serta prop baru (`leafless_tree`, `memory_stone`, `castle_pillar`, `shadow_lantern`, `drawShadowFog`, `drawMemoryLantern`).
- **Audio Baru (`AudioManager.js`):** BGM `dark_forest` & `shadow_boss` bertempo pelan dengan piano/harpa minor lembut yang tetap ramah anak.
- **Koleksi Baru & Integrasi Peta:** 4 stiker baru (*Friendly Wisp*, *Gagak Penjaga*, *Shadow Knight*, *Siluet Shadow King*) + 5 sketsa pemandangan baru (total **27 Stiker** & **30 Sketsa**), penanda **Arc 6 Playable** di Peta 8 Arc, tombol **`🌑 Lanjut ke Arc 6: Dark Forest`** dari penutup Arc 5, dan *Auto-Save* lintas Arc.

---

## [1.3.0] — Ekspansi Arc 5: *The Kingdom of Forgotten Creatures* & Sistem 5 Pusaka

### Fitur & Konten Baru
- **`src/data/arc-05.json`** — 5 lokasi pastel fantasi yang saling terhubung dengan alur rekonsiliasi kelompok langit & hutan/peri: *Dragon Valley*, *Unicorn Forest*, *Phoenix Mountain*, *Fairy Kingdom*, dan *The Royal Tree Palace*.
- **9 Tahap & Teka-Teki Kolaborasi 5 Karakter:** Tahan percikan api naga kecil & bersihkan asap sarang (Salma + Kana + Fatima), baca prasasti kuno & temukan jejak Unicorn (Aisy + Fatima), nyalakan 3 lentera api suci & sapa Phoenix (Salma + Kana + Fatima), mekarkan jembatan bunga pelangi & damaikan 3 sahabat kecil (Mikayla + Fatima + Aisy), Mini Boss **Tempest Griffin** (siklus 3×), Main Boss **Sidang Perdamaian 5 Pilar Persatuan** (Naga, Unicorn, Phoenix, Peri, Elf), Kemah Istana, dan *cliffhanger* menuju **Arc 6: The Dark Forest of Shadows**.
- **Sistem Upgrade 5 Pusaka (`relicsUpgraded`):** Penyelesaian *Sidang Perdamaian* menganugerahkan **Compass of Wisdom**, **Shield of Courage**, **Blooming Charm**, **Star Bell**, dan **Pendant of Light** dengan status **"Pusaka Aktif"** yang tersimpan di *Auto-Save*: cincin aura emas pada *leader*, bingkai tombol *Power* berkilau emas, efek gelombang sekunder emas saat aktivasi *power*, serta peningkatan jangkauan efektif **+20%**.
- **Color Scripting Pastel Fantasi (`EnvironmentArt.js`, `Renderer.js`):** Hijau zamrud lembut, awan pink pastel (`#F9C6D0`), emas istana (`#F4D35E`), partikel kelopak pink & bintang emas, sungai pelangi bebas *softlock* (`_resolveSteppingRiverCollision` di *Fairy Kingdom*), serta prop baru (`pastel_cloud_tree`, `golden_spire`, `rainbow_arch`, `phoenix_brazier`, `royal_lantern`, sarang naga, prasasti kuno, lentera phoenix, dan pilar persatuan).
- **Audio Baru (`AudioManager.js`):** BGM `kingdom_fairy` & `kingdom_boss` bernuansa kerajaan dongeng ceria-megah, SFX `relic_upgrade`, serta pelengkapan frekuensi `Ab3`/`Eb4` untuk `cave_boss`.
- **Koleksi Baru & Integrasi Peta:** 5 stiker baru (*Bayi Naga*, *Unicorn Perak*, *Anak Phoenix*, *Tempest Griffin*, *Lencana 5 Pusaka*) + 5 sketsa pemandangan baru (total **23 Stiker** & **25 Sketsa**), penanda **Arc 5 Playable** di Peta 8 Arc, tombol **`👑 Lanjut ke Arc 5: Forgotten Creatures`** dari penutup Arc 4, dan *Auto-Save* lintas Arc.

---

## [1.2.1] — Hotfix Collider Jembatan Bertahap & Jangkauan Power (Arc 1–4)

### Perbaikan Bug Gameplay (Anti-Softlock)
- **Collider Pijakan & Jembatan Sungai Individual (`src/engine/GameEngine.js`):** Menambahkan helper `_resolveSteppingRiverCollision` dan `_resolveBridgeRiverCollision` agar setiap pijakan yang telah mekar/terbuka langsung membuka akses jalan secara bertahap dan mulus (tanpa celah air tak terlihat di tepi sungai dan tanpa *snap-back* ke tepi barat saat bergerak diagonal atau menunggu pijakan berikutnya) dengan koridor jalan lega (~144px) untuk *leader* + 4 anggota *party*.
- **Audit Penuh Seluruh Zona Penyeberangan Arc 1–4:** Diterapkan pada *Fairy Meadow* (Arc 1), *Moonlight Shore* & *Mermaid's Garden* (Arc 2), *The Singing River* & *Crocodile Marsh* (Arc 3), *The Underground Lake* (Arc 4), serta pelebaran bukaan jembatan bunga *The Broken Bridge & Altar* (Arc 1, dari 144px menjadi 168px).
- **Perluasan & Pengamanan Jangkauan Power (Arc 1–4):** Memperlebar radius efektif *Ancient Light* (Kana), *Heart of Bloom* (Mikayla), *Pathfinder's Insight* (Aisy), dan *Nature Whisper* (Fatima) beserta gelombang visualnya (`aisy: 260`, `salma: 125`, `mikayla: 280`, `fatima: 260`, `kana: 310`). Khusus rangkaian pijakan sungai (*lotus*, *coral*, *buaya*, *lumut cahaya*), jangkauan diperluas ke `390px` dengan deduplikasi SFX/*Auto-Save* per aktivasi sehingga pemain dapat menyeberang baik secara bertahap satu per satu maupun langsung menjangkau kuncup di depan mereka.

---

## [1.2.0] — Ekspansi Arc 4: *The Whispering Caves*

### Fitur & Konten Baru
- **`src/data/arc-04.json`** — 5 lokasi gua bawah tanah yang saling terhubung: *The Crystal Entrance* (dinding ilusi rahasia), *Glowworm Cavern*, *The Underground Lake*, *The Forgotten Dwarven City*, dan *The Hall of Echoes*.
- **9 Tahap & Teka-Teki Kolaborasi 5 Karakter:** Menyingkap dinding ilusi (Aisy), mengusir kabut & memanggil *glowworm* (Kana + Fatima), menahan kerikil kristal & menumbuhkan lumut cahaya (Salma + Mikayla), misi sampingan **3 Crystal Sprite** (Aisy + Fatima + Mikayla), Mini Boss **Echo Golem** (siklus 3× hingga membungkuk ramah), Main Boss **5 Kristal Gema** untuk mengungkap **Mural 5 Penjaga**, Kemah Gua, dan *cliffhanger* menuju **Arc 5: The Kingdom of Forgotten Creatures**.
- **Color Scripting Ungu Gelap, Biru Neon & Lavender (`EnvironmentArt.js`, `Renderer.js`):** Palet `#261C38`, `#4CE0D2`, `#C8A2FF`, sinar kristal diagonal, kunang-kunang/glowworm neon, halo lentera gua, serta prop baru (`lavender_crystal`, `glowworm_vine`, `dwarven_arch`, `crystal_cart`, `cave_lantern`, `illusion_wall`, `echo_crystal`).
- **Audio Baru (`AudioManager.js`):** BGM `cave_crystal` dan `cave_boss` bernuansa gua kristal hangat dengan gema marimba/bell lembut.
- **Koleksi Baru & Integrasi Peta:** 4 stiker baru (*Glowworm*, *Crystal Sprite*, *Echo Golem*, *Mural 5 Penjaga*) + 5 sketsa pemandangan baru (total **18 Stiker** & **20 Sketsa**), penanda **Arc 4 Playable** di Peta 8 Arc, tombol **`💎 Lanjut ke Arc 4: Whispering Caves`** dari penutup Arc 3, dan *Auto-Save* lintas Arc.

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
