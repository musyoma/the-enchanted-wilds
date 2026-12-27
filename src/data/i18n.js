// Bilingual localization (ID / EN), custom 5-Guardian name sync, & English Storybook entries (v2.2).

import { DEFAULT_NAMES } from './customization.js';

let activeLang = 'id';
let customNames = { ...DEFAULT_NAMES };

export function getLang() {
  return activeLang;
}

export function setLang(lang) {
  activeLang = lang === 'en' ? 'en' : 'id';
  return activeLang;
}

export function sanitizeCustomName(val, fallback) {
  const cleaned = String(val || '').replace(/\s+/g, ' ').trim().slice(0, 12);
  return cleaned || fallback;
}

export function setCustomNames(map) {
  const next = { ...DEFAULT_NAMES };
  if (map && typeof map === 'object') {
    Object.keys(DEFAULT_NAMES).forEach((id) => {
      next[id] = sanitizeCustomName(map[id], DEFAULT_NAMES[id]);
    });
  }
  customNames = next;
  return { ...customNames };
}

export function getCustomNames() {
  return { ...customNames };
}

export function getCharacterName(id) {
  return customNames[id] || DEFAULT_NAMES[id] || id;
}

export function replaceCharacterNames(text) {
  if (!text || typeof text !== 'string') return text || '';
  return text.replace(/\b(Aisy|Salma|Mikayla|Fatima|Kana)\b/g, (match) => {
    const key = match.toLowerCase();
    return customNames[key] || match;
  });
}

const DICT = {
  id: {
    badge_default: 'ULTIMATE FAMILY EDITION • 8-ARC SAGA',
    badge_done: '👑 ULTIMATE FAMILY • FULL 8 ARCS',
    title_sub: 'Petualangan Lengkap 8 Wilayah • 5 Penjaga Cilik',
    btn_continue: '▶ Lanjutkan',
    btn_new: '✨ Mulai Petualangan',
    btn_camp: '⛺ Kemah Penjaga',
    btn_journal: '🗺️ Jurnal & Peta',
    btn_cert: '🎓 Unduh Sertifikat',
    btn_install: '📲 Pasang di HP',
    btn_personalize: '✏️ Ubah Nama & Warna',
    music: '🎵 Musik',
    sfx: '🔔 Efek',
    slot_label: 'Slot',
    slot_empty: 'Kosong',
    slot_stickers: 'Stiker',
    btn_skip: 'Lewati',
    btn_next: 'Lanjut ▸',
    btn_enter_forest: '✨ Masuk Hutan',
    btn_close: 'Tutup',
    btn_save: '💾 Simpan',
    btn_back: '↩️ Kembali',
    btn_reset_names: '🔄 Reset ke Nama Asli',
    btn_resume: '▶ Lanjut Main',
    btn_title: '🏠 Layar Judul',
    btn_reset_slot: '🔄 Reset Slot',
    btn_studio: '🎙️ Studio Suara',
    btn_export: '⬇️ Ekspor (.json)',
    btn_import: '⬆️ Impor (.json)',
    btn_color_sketch: '🎨 Warnai',
    tab_stickers: '📖 Stiker',
    tab_sketches: '🎨 Sketsa',
    tab_storybook: '📚 Dongeng',
    tab_wardrobe: '👗 Aksesori',
    tab_voice: '🎙️ Suara',
    tab_map: '🗺️ Peta',
    journal_title: '📖 Buku Jurnal',
    pause_title: '⏸️ Istirahat & Pengaturan',
    pause_sub: 'Progres cerita, nama kustom, warna baju, stiker & sketsa tersimpan otomatis!',
    lang_label: '🌐 Bahasa',
    timer_label: '⏰ Timer Tidur',
    timer_off: 'Mati',
    magic_touch_label: '✨ Sentuh Ajaib (Mode Balita)',
    on: 'Aktif',
    off: 'Mati',
    personalize_title: '✏️ Personalisasi 5 Penjaga',
    personalize_sub: 'Ubah nama (maks. 12 huruf) dan pilih warna pastel baju/kerudung favorit!',
    name_placeholder: 'Nama karakter',
    map_hint: '🔒 Wilayah terbuka berurutan — selesaikan Arc sebelumnya untuk membuka Arc baru!',
    locked_arc_btn: '🔒 Terkunci',
    play_arc_btn: '▶ Mainkan Arc {n}',
    replay_arc_btn: '🔄 Main Ulang Arc {n}',
    tts_play: '🔊 Bacakan Cerita',
    tts_pause: '⏸️ Jeda',
    tts_resume: '▶️ Lanjut',
    tts_stop: '⏹️ Berhenti',
    tts_reading: '🔊 Membacakan paragraf {i} dari {total}...',
    tts_done: '📚 Selesai membacakan cerita!',
    story_locked: '🔒 Selesaikan seluruh 9 tahap di Arc {n} untuk membuka kisah bergambar ini!',
    voice_intro: '🎙️ Rekam suara reaksi singkat (maks. 4,5 detik) dari Mama, Papa, atau anak-anak untuk masing-masing karakter! Suara otomatis diputar saat Switch 1-Tap atau mulai berbicara di dialog.',
    voice_rec: '🔴 Rekam',
    voice_play: '▶️ Putar',
    voice_del: '🗑️ Hapus',
    voice_saved: '✅ Suara Keluarga ({d}s)',
    voice_default: '🔔 SFX Bawaan',
    no_acc: 'Tanpa Aksesori',
    no_acc_desc: 'Tampilan asli lima penjaga cilik.',
    equipped: 'Dipakai ✓',
    equip: 'Pakai',
    photo_save: '📸 Simpan Foto',
    photo_close: '✖️ Tutup',
    photo_saved: '📸 Foto kenangan berhasil disimpan!',
    camp_tidy: '🔄 Rapikan',
    camp_title: '⛺ Kemah Penjaga',
    coloring_title: '🎨 Buku Mewarnai',
    coloring_brush: '🖌️ Kuas',
    coloring_fill: '🪣 Isi',
    coloring_undo: '↩️ Undo',
    coloring_reset: '🔄 Reset',
    coloring_save: '💾 Simpan PNG',
    coloring_saved: '🎨 Gambar mewarnai berhasil disimpan!',
    bedtime_title: '🌙 Waktunya Istirahat',
    bedtime_msg: 'Waktunya istirahat dulu ya, para Penjaga Cilik! Progres kalian sudah tersimpan aman.',
    bedtime_extend: '⏰ +15 Menit (Orang Tua)',
    pwa_title: '📲 Pasang di HP / Tablet',
    pwa_ios_1: '1. Ketuk ikon <strong>Bagikan (Share)</strong> di Safari/browser.',
    pwa_ios_2: '2. Pilih <strong>“Tambah ke Layar Utama”</strong> (Add to Home Screen).',
    pwa_ok: 'Mengerti!',
    cert_downloaded: '🎓 Sertifikat Penjaga Cilik berhasil diunduh!',
    export_ok: '💾 Cadangan progres (.json) berhasil diunduh!',
    import_ok: '✅ Progres berhasil diimpor ke Slot {slot}!',
    import_fail: '❌ File JSON tidak valid atau bukan cadangan The Enchanted Wilds.',
    saved_personalize: '✨ Nama & warna pakaian berhasil disimpan!',
    slot_switched: '👤 Beralih ke Slot {slot}',
    confirm_reset: 'Yakin ingin mereset Slot {slot}? Hanya Arc 1 yang akan terbuka kembali.',
    stage_label: 'Tahap {s}/9',
    action_label: 'Aksi',
    greet_label: 'Sapa',
    sketch_label: 'Sketsa',
    finale_title: 'The Enchanted Wilds Pulih!',
    finale_tbc: '“Petualangan kalian belum berakhir...”',
    finale_credits: 'Terima kasih telah menemani Aisy, Salma, Mikayla, Fatima, dan Kana menjaga cahaya hutan!'
  },
  en: {
    badge_default: 'ULTIMATE FAMILY EDITION • 8-ARC SAGA',
    badge_done: '👑 ULTIMATE FAMILY • FULL 8 ARCS',
    title_sub: 'Complete 8-Realm Adventure • 5 Little Guardians',
    btn_continue: '▶ Continue',
    btn_new: '✨ New Adventure',
    btn_camp: '⛺ Guardian Camp',
    btn_journal: '🗺️ Journal & Map',
    btn_cert: '🎓 Certificate',
    btn_install: '📲 Install App',
    btn_personalize: '✏️ Names & Outfits',
    music: '🎵 Music',
    sfx: '🔔 SFX',
    slot_label: 'Slot',
    slot_empty: 'Empty',
    slot_stickers: 'Stickers',
    btn_skip: 'Skip',
    btn_next: 'Next ▸',
    btn_enter_forest: '✨ Enter Forest',
    btn_close: 'Close',
    btn_save: '💾 Save',
    btn_back: '↩️ Back',
    btn_reset_names: '🔄 Reset Names',
    btn_resume: '▶ Resume',
    btn_title: '🏠 Title Screen',
    btn_reset_slot: '🔄 Reset Slot',
    btn_studio: '🎙️ Voice Studio',
    btn_export: '⬇️ Export (.json)',
    btn_import: '⬆️ Import (.json)',
    btn_color_sketch: '🎨 Color It',
    tab_stickers: '📖 Stickers',
    tab_sketches: '🎨 Sketches',
    tab_storybook: '📚 Storybook',
    tab_wardrobe: '👗 Wardrobe',
    tab_voice: '🎙️ Voices',
    tab_map: '🗺️ Map',
    journal_title: '📖 Adventure Journal',
    pause_title: '⏸️ Pause & Settings',
    pause_sub: 'Story progress, custom names, outfits, stickers & sketches auto-save!',
    lang_label: '🌐 Language',
    timer_label: '⏰ Bedtime Timer',
    timer_off: 'Off',
    magic_touch_label: '✨ Magic Touch (Toddler Mode)',
    on: 'On',
    off: 'Off',
    personalize_title: '✏️ Personalize 5 Guardians',
    personalize_sub: 'Rename (max 12 chars) and pick favorite pastel outfit colors!',
    name_placeholder: 'Character name',
    map_hint: '🔒 Realms unlock in order — finish the previous Arc to unlock the next!',
    locked_arc_btn: '🔒 Locked',
    play_arc_btn: '▶ Play Arc {n}',
    replay_arc_btn: '🔄 Replay Arc {n}',
    tts_play: '🔊 Read Aloud',
    tts_pause: '⏸️ Pause',
    tts_resume: '▶️ Resume',
    tts_stop: '⏹️ Stop',
    tts_reading: '🔊 Reading paragraph {i} of {total}...',
    tts_done: '📚 Finished reading the story!',
    story_locked: '🔒 Complete all 9 stages in Arc {n} to unlock this picture story!',
    voice_intro: '🎙️ Record short family voice clips (max 4.5s) for each character! Clips play automatically on 1-Tap Switch or when talking in dialogues.',
    voice_rec: '🔴 Record',
    voice_play: '▶️ Play',
    voice_del: '🗑️ Delete',
    voice_saved: '✅ Family Voice ({d}s)',
    voice_default: '🔔 Default SFX',
    no_acc: 'No Accessory',
    no_acc_desc: 'Original look of the five little guardians.',
    equipped: 'Equipped ✓',
    equip: 'Wear',
    photo_save: '📸 Save Photo',
    photo_close: '✖️ Close',
    photo_saved: '📸 Keepsake photo saved!',
    camp_tidy: '🔄 Tidy Up',
    camp_title: '⛺ Guardian Camp',
    coloring_title: '🎨 Coloring Book',
    coloring_brush: '🖌️ Brush',
    coloring_fill: '🪣 Fill',
    coloring_undo: '↩️ Undo',
    coloring_reset: '🔄 Reset',
    coloring_save: '💾 Save PNG',
    coloring_saved: '🎨 Colored artwork saved!',
    bedtime_title: '🌙 Bedtime Rest',
    bedtime_msg: 'Time to rest for now, Little Guardians! Your adventure progress is saved safely.',
    bedtime_extend: '⏰ +15 Min (Parent)',
    pwa_title: '📲 Install on Phone / Tablet',
    pwa_ios_1: '1. Tap the <strong>Share</strong> icon in Safari/your browser.',
    pwa_ios_2: '2. Choose <strong>“Add to Home Screen”</strong>.',
    pwa_ok: 'Got it!',
    cert_downloaded: '🎓 Little Guardians Certificate downloaded!',
    export_ok: '💾 Progress backup (.json) downloaded!',
    import_ok: '✅ Progress imported into Slot {slot}!',
    import_fail: '❌ Invalid JSON file or not a The Enchanted Wilds backup.',
    saved_personalize: '✨ Names & outfit colors saved!',
    slot_switched: '👤 Switched to Slot {slot}',
    confirm_reset: 'Reset Slot {slot}? Only Arc 1 will be unlocked again.',
    stage_label: 'Stage {s}/9',
    action_label: 'Action',
    greet_label: 'Talk',
    sketch_label: 'Sketch',
    finale_title: 'The Enchanted Wilds Restored!',
    finale_tbc: '“Your adventure is not over yet...”',
    finale_credits: 'Thank you for guiding Aisy, Salma, Mikayla, Fatima, and Kana to protect the forest light!'
  }
};

export function t(key, params = {}) {
  const table = DICT[activeLang] || DICT.id;
  let str = table[key] ?? DICT.id[key] ?? key;
  Object.keys(params).forEach((k) => {
    str = str.replaceAll(`{${k}}`, String(params[k]));
  });
  return replaceCharacterNames(str);
}

export const STORYBOOK_ENTRIES_EN = {
  'arc-01': {
    badge: 'Arc 1 • Whispering Woods',
    title: 'Secret of Whispering Woods',
    subtitle: 'First Meeting & The Deer of Light',
    paragraphs: [
      'One golden morning, five sisters — Aisy, Salma, Mikayla, Fatima, and little Kana — followed a white rabbit named Pip to a hidden door inside a giant tree.',
      'When Kana’s pendant touched the carving, they stepped into The Enchanted Wilds. Using five magical items, they helped Luma the Fairy, Grandpa Oki, and three baby squirrels in the Old Tree Village.',
      'Instead of fighting the Bramble Boar, they gently calmed it with Salma’s shield, Kana’s light, and Mikayla’s blooms until it fell fast asleep.',
      'At the Four-Pillar Altar, the five sisters united to free Sylvain, Guardian of the Woods. The forest glowed bright green again, and their grand journey had just begun!'
    ]
  },
  'arc-02': {
    badge: 'Arc 2 • Crystal Lake',
    title: 'Mystery of Crystal Lake',
    subtitle: 'Moonlight & Mirror of Memories',
    paragraphs: [
      'On the shores of Moonlight Shore, the five little guardians met Marina the Mermaid, who asked for help protecting Crystal Lake from purple shadows.',
      'They crossed the Floating Islands and Mermaid’s Garden, rescuing three Light Fish so Queen Coralina could open the path to the Sunken Palace.',
      'After gently calming the ancient Tide Turtle, they reached The Mirror Lake and aligned four memory mirrors together.',
      'The Crystal of Memories shone silver once more, revealing the forest’s past and a clue leading toward the River of Lost Time.'
    ]
  },
  'arc-03': {
    badge: 'Arc 3 • River of Lost Time',
    title: 'River of Lost Time',
    subtitle: 'Friendly Crocs & Chronos the Wizard',
    paragraphs: [
      'The Singing River began flowing backward, freezing leaf boats in place. Aisy read the ancient clock stone while Kana warmed the frozen bubbles with her light.',
      'In Crocodile Marsh, Fatima spoke softly to sleepy crocodiles until they happily formed a safe bridge across the water.',
      'Behind an upward-flowing waterfall and inside Timebend Canyon, the sisters rescued three Hourglass Birds trapped in time bubbles.',
      'In The Lost Village, Chronos revealed that time went wild because of the rising Shadow King, and pointed toward the underground crystal caves.'
    ]
  },
  'arc-04': {
    badge: 'Arc 4 • Whispering Caves',
    title: 'Whispering Caves & Ancient Mural',
    subtitle: 'Glowworms & Five Guardians',
    paragraphs: [
      'Behind the illusion wall of Crystal Entrance, thousands of soft blue glowworms twinkled overhead like secret underground stars.',
      'Mikayla grew glowing moss stepping-stones across the Underground Lake, and together they helped three Crystal Sprites find their lost lanterns in the Forgotten Dwarven City.',
      'Echo Golem, startled by loud echoes, bowed kindly after the sisters calmed its heart with courage and gentleness.',
      'When five Echo Crystals chimed in harmony, an ancient mural lit up — showing five little girls bringing hope to the forest!'
    ]
  },
  'arc-05': {
    badge: 'Arc 5 • Kingdom of Forgotten Creatures',
    title: 'Kingdom of Forgotten Creatures',
    subtitle: 'Friendship & Five Golden Relics',
    paragraphs: [
      'In a bright pastel sky kingdom, baby dragons, silver unicorns, phoenix chicks, fairies, and elves blamed one another when shadow smoke covered their nests.',
      'The sisters cleared the smoke in Dragon Valley, read the peace tablet in Unicorn Forest, lit sacred lanterns on Phoenix Mountain, and reunited three small friends in Fairy Kingdom.',
      'After calming the Tempest Griffin at the Royal Tree Palace, they aligned five Unity Pillars so the Elf King and Fairy Queen smiled together again.',
      'In gratitude, the kingdom upgraded all five relics — glowing bright gold and stronger than ever!'
    ]
  },
  'arc-06': {
    badge: 'Arc 6 • Dark Forest of Shadows',
    title: 'Dark Forest & Shield of Courage',
    subtitle: 'A Little Light in the Dark',
    paragraphs: [
      'Inside the misty Blackwood Forest, the warm glow from Kana’s pendant became the lantern guiding every step forward.',
      'The sisters never feared the tiny Friendly Wisps of the Valley of Lost Souls — instead they comforted them and lit three Memory Lanterns with the Gate Raven.',
      'At the castle gates, they broke the shadows around the Shadow Knight and met the Shadow King for the first time.',
      'Learning Kana’s pendant was the key to the Last Gate, Salma raised a giant shield so everyone escaped safely toward the clouds above!'
    ]
  },
  'arc-07': {
    badge: 'Arc 7 • Celestial Sanctuary',
    title: 'Secret of the First Light',
    subtitle: 'Sky Temple & Truth of the Past',
    paragraphs: [
      'High among the white Sky Islands, living clouds lined up to form a bridge leading to Elder Lumina’s Temple of the First Light.',
      'Aisy decoded star constellations in the Garden of Stars, Fatima spoke with tiny Starling birds, and Kana lit the First Light torches in the Hall of Creation.',
      'After passing the Starlight Sentinel’s gentle trial and aligning five star pillars at the Celestial Gate, the final secret shone clear.',
      'The Shadow King was once the First Guardian whose heart was hurt — he could be healed, not destroyed!'
    ]
  },
  'arc-08': {
    badge: 'Arc 8 • Heart of the Forest',
    title: 'The Five Guardians',
    subtitle: 'Healing & Promise of Home',
    paragraphs: [
      'Back in the fading Whispering Woods, friends from every Arc — Pip, Sylvain, Luma, Chronos, Crystal Sprites, the Elf King, Fairy Queen, and Elder Lumina — gathered to share their light.',
      'At Heart of the Forest, the sisters calmed the Shadow Tempest until the giant Mother Tree bloomed lush green once more.',
      'Inside the First Light Chamber, all five united to heal the Shadow King: Salma’s shield, Aisy’s four memory seals, Fatima’s Star Bell, Mikayla’s blooms, and Kana’s radiant Ancient Light.',
      'Gold and green light burst across the world! The healed First Guardian crowned them The Five Guardians of the Enchanted Wilds as they stepped home with forever friends.'
    ]
  }
};

export function getLocalizedStoryEntry(entry, lang = activeLang) {
  const en = lang === 'en' ? STORYBOOK_ENTRIES_EN[entry.arcId] : null;
  const src = en || entry;
  return {
    ...entry,
    badge: replaceCharacterNames(src.badge),
    title: replaceCharacterNames(src.title),
    subtitle: replaceCharacterNames(src.subtitle),
    paragraphs: (src.paragraphs || []).map((p) => replaceCharacterNames(p))
  };
}
