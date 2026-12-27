// World Lore, 8-Arc Story Bible Map, Prologue Slides, Chapter Cards & Ogu-style Scenic Sketches

export const PROLOGUE_SLIDES = [
  {
    id: 'prologue_1',
    badge: 'Prolog • 1 dari 3',
    title: 'Dunia di Balik Kabut',
    text: 'Dahulu kala, tersembunyi dari pandangan manusia, hiduplah dunia ajaib bernama The Enchanted Wilds. Danau penyimpan kenangan, sungai pengatur waktu, dan desa di atas pepohonan bernapas dalam cahaya hangat bernama The First Light.'
  },
  {
    id: 'prologue_2',
    badge: 'Prolog • 2 dari 3',
    title: 'Bayangan yang Perlahan Menyebar',
    text: 'Namun kini, kekuatan misterius bernama The Eternal Shadow perlahan memudarkan cahaya kehidupan hutan. Para penjaga tertidur, sungai mulai terhenti, dan makhluk-makhluk kecil kehilangan keberanian mereka.'
  },
  {
    id: 'prologue_3',
    badge: 'Prolog • 3 dari 3',
    title: 'Kelinci Putih & Liontin Bercahaya',
    text: 'Di suatu pagi keemasan, lima kakak-adik — Aisy, Salma, Mikayla, Fatima, dan si kecil Kana — bertemu kelinci putih bernama Pip yang membawa liontin bercahaya menuju sebuah pintu tersembunyi di pohon raksasa...'
  }
];

export const CHAPTERS = {
  bab_1: {
    id: 'bab_1',
    numeral: 'BAB I',
    title: 'Pintu yang Terlupakan',
    subtitle: 'The Forgotten Entrance'
  },
  bab_2: {
    id: 'bab_2',
    numeral: 'BAB II',
    title: 'Bisikan di Balik Ranting',
    subtitle: 'Whispering Woods'
  },
  bab_3: {
    id: 'bab_3',
    numeral: 'BAB III',
    title: 'Air Mata Padang Peri',
    subtitle: 'Fairy Meadow'
  },
  bab_4: {
    id: 'bab_4',
    numeral: 'BAB IV',
    title: 'Desa di Atas Pepohonan',
    subtitle: 'The Old Tree Village'
  },
  bab_5: {
    id: 'bab_5',
    numeral: 'BAB V',
    title: 'Rusa Cahaya & Altar Segel',
    subtitle: 'The Broken Bridge & Altar'
  },
  epilog: {
    id: 'epilog',
    numeral: 'EPILOG',
    title: 'Cahaya Pertama & Janji Baru',
    subtitle: 'Menuju Crystal Lake'
  },
  bab_2_1: {
    id: 'bab_2_1',
    numeral: 'ARC II • BAB I',
    title: 'Pantai Cahaya Bulan',
    subtitle: 'Moonlight Shore'
  },
  bab_2_2: {
    id: 'bab_2_2',
    numeral: 'ARC II • BAB II',
    title: 'Jembatan di Atas Pulau',
    subtitle: 'The Floating Islands'
  },
  bab_2_3: {
    id: 'bab_2_3',
    numeral: 'ARC II • BAB III',
    title: 'Taman Putri Duyung',
    subtitle: "Mermaid's Garden"
  },
  bab_2_4: {
    id: 'bab_2_4',
    numeral: 'ARC II • BAB IV',
    title: 'Istana di Dasar Air',
    subtitle: 'The Sunken Palace'
  },
  bab_2_5: {
    id: 'bab_2_5',
    numeral: 'ARC II • BAB V',
    title: 'Cermin Kenangan Purba',
    subtitle: 'The Mirror Lake'
  },
  epilog_2: {
    id: 'epilog_2',
    numeral: 'EPILOG II',
    title: 'Pantulan Masa Lalu',
    subtitle: 'Menuju River of Lost Time'
  },
  bab_3_1: {
    id: 'bab_3_1',
    numeral: 'ARC III • BAB I',
    title: 'Sungai yang Bersenandung',
    subtitle: 'The Singing River'
  },
  bab_3_2: {
    id: 'bab_3_2',
    numeral: 'ARC III • BAB II',
    title: 'Rawa Buaya Mengantuk',
    subtitle: 'Crocodile Marsh'
  },
  bab_3_3: {
    id: 'bab_3_3',
    numeral: 'ARC III • BAB III',
    title: 'Air Terjun ke Langit',
    subtitle: 'The Waterfall of Secrets'
  },
  bab_3_4: {
    id: 'bab_3_4',
    numeral: 'ARC III • BAB IV',
    title: 'Ngarai Pasir Waktu',
    subtitle: 'Timebend Canyon'
  },
  bab_3_5: {
    id: 'bab_3_5',
    numeral: 'ARC III • BAB V',
    title: 'Desa yang Membeku',
    subtitle: 'The Lost Village'
  },
  epilog_3: {
    id: 'epilog_3',
    numeral: 'EPILOG III',
    title: 'Janji Sang Penyihir',
    subtitle: 'Menuju The Whispering Caves'
  }
};

export const SKETCHES = [
  {
    id: 'sketch_entrance',
    arcId: 'arc-01',
    zoneId: 'forgotten_entrance',
    title: 'Pintu Pohon Raksasa',
    location: 'The Forgotten Entrance',
    artist: 'Aisy',
    icon: '🌳',
    loreText: 'Ukiran melingkar di pintu pohon ini menggambarkan lima bintang kecil mengelilingi satu cahaya besar. Aisy yakin pintu ini tidak terbuka secara kebetulan.',
    hint: 'Temukan batu sketsa di dekat pohon barat di Pintu Masuk Hutan.'
  },
  {
    id: 'sketch_woods',
    arcId: 'arc-01',
    zoneId: 'whispering_woods',
    title: 'Persimpangan Bisikan',
    location: 'Whispering Woods',
    artist: 'Salma',
    icon: '🧭',
    loreText: 'Dulu para penjelajah hutan memakai tiga lorong ini untuk menjaga keseimbangan arah. Saat cahaya melemah, kabut membuat siapa pun yang ragu berputar kembali ke awal.',
    hint: 'Sketsa dari batu pemandangan di sebelah utara Meja Pusaka.'
  },
  {
    id: 'sketch_meadow',
    arcId: 'arc-01',
    zoneId: 'fairy_meadow',
    title: 'Air Terjun Padang Peri',
    location: 'Fairy Meadow',
    artist: 'Mikayla',
    icon: '💧',
    loreText: 'Air jernih ini konon berasal jauh dari Danau Crystal Lake—tempat kenangan masa lalu hutan tersimpan seperti pantulan bintang di atas cermin air.',
    hint: 'Berdiri di dekat batu tepi sungai sebelah barat Fairy Meadow.'
  },
  {
    id: 'sketch_village',
    arcId: 'arc-01',
    zoneId: 'old_tree_village',
    title: 'Lentera Desa Pohon Tua',
    location: 'The Old Tree Village',
    artist: 'Fatima',
    icon: '🏮',
    loreText: 'Lentera-lentera ini dinyalakan dengan embun kunang-kunang sejak ratusan tahun lalu. Kakek Oki berkata, dulu ada sungai yang mengalir melintasi waktu di balik desa ini.',
    hint: 'Kunjungi batu pemandangan di dekat rumah pohon utara.'
  },
  {
    id: 'sketch_altar',
    arcId: 'arc-01',
    zoneId: 'broken_bridge_altar',
    title: 'Altar Empat Pilar',
    location: 'The Broken Bridge & Altar',
    artist: 'Kana',
    icon: '🦌',
    loreText: 'Konon di gua bawah tanah jauh di timur terdapat mural kuno bergambar lima anak perempuan. Penjaga Pertama pun dulu lahir dari cahaya hangat seperti yang bersinar di liontin Kana.',
    hint: 'Temukan batu sketsa di sisi timur Altar Sylvain.'
  },
  {
    id: 'sketch_shore',
    arcId: 'arc-02',
    zoneId: 'moonlight_shore',
    title: 'Mercusuar Pantai Bulan',
    location: 'Moonlight Shore',
    artist: 'Aisy',
    icon: '🌙',
    loreText: 'Cahaya bulan perak memantul di atas kristal air. Putri duyung mengatakan setiap ombak menyimpan nyanyian lembut masa lalu.',
    hint: 'Temukan batu sketsa di utara Moonlight Shore.'
  },
  {
    id: 'sketch_islands',
    arcId: 'arc-02',
    zoneId: 'floating_islands',
    title: 'Pulau Kristal Melayang',
    location: 'The Floating Islands',
    artist: 'Salma',
    icon: '🏝️',
    loreText: 'Pulau-pulau batu karang ini mengapung berkat keseimbangan Cahaya Bulan dan arus kristal di bawah permukaan danau.',
    hint: 'Berdiri di dekat batu sketsa barat di Floating Islands.'
  },
  {
    id: 'sketch_garden',
    arcId: 'arc-02',
    zoneId: 'mermaids_garden',
    title: 'Taman Karang Bercahaya',
    location: "Mermaid's Garden",
    artist: 'Mikayla',
    icon: '🪸',
    loreText: 'Ikan Cahaya kecil membantu bunga karang tetap mekar bahkan saat matahari bersembunyi di balik awan malam.',
    hint: 'Temukan batu sketsa dekat Ratu Coralina di Mermaid\'s Garden.'
  },
  {
    id: 'sketch_palace',
    arcId: 'arc-02',
    zoneId: 'sunken_palace',
    title: 'Gapura Istana Tenggelam',
    location: 'The Sunken Palace',
    artist: 'Fatima',
    icon: '🏰',
    loreText: 'Istana tua ini dibangun para penjaga air ratusan tahun silam untuk menjaga rahasia Crystal of Memories tetap aman.',
    hint: 'Sketsa dari batu pemandangan di utara ruang Penyu Arus.'
  },
  {
    id: 'sketch_mirror',
    arcId: 'arc-02',
    zoneId: 'mirror_lake',
    title: 'Cermin Danau Kenangan',
    location: 'The Mirror Lake',
    artist: 'Kana',
    icon: '💎',
    loreText: 'Permukaan airnya menunjukkan masa lalu dan kemungkinan masa depan. Di tepinya tampak riak air mengalir balik menuju River of Lost Time.',
    hint: 'Temukan batu sketsa di sisi timur The Mirror Lake.'
  },
  {
    id: 'sketch_river',
    arcId: 'arc-03',
    zoneId: 'singing_river',
    title: 'Senandung Sungai Waktu',
    location: 'The Singing River',
    artist: 'Aisy',
    icon: '⏳',
    loreText: 'Batu jam di tepi sungai ini berdetak mengikuti irama ombak. Saat arus berputar mundur, perahu daun pun ikut menari melawan waktu.',
    hint: 'Sketsa dari batu pemandangan di utara Sungai Bersenandung.'
  },
  {
    id: 'sketch_marsh',
    arcId: 'arc-03',
    zoneId: 'crocodile_marsh',
    title: 'Buaya Penjaga Rawa',
    location: 'Crocodile Marsh',
    artist: 'Salma',
    icon: '🐊',
    loreText: 'Konon para buaya rawa dahulu meninabobokan arus waktu dengan kibasan ekor lembut mereka setiap senja tiba.',
    hint: 'Temukan batu sketsa di tepi barat Crocodile Marsh.'
  },
  {
    id: 'sketch_waterfall',
    arcId: 'arc-03',
    zoneId: 'waterfall_secrets',
    title: 'Air Terjun Terbalik',
    location: 'The Waterfall of Secrets',
    artist: 'Mikayla',
    icon: '🌊',
    loreText: 'Airnya mengalir naik ke langit biru nila seolah mencoba mengembalikan kenangan indah yang sempat hanyut.',
    hint: 'Temukan batu sketsa di sebelah barat air terjun terbalik.'
  },
  {
    id: 'sketch_canyon',
    arcId: 'arc-03',
    zoneId: 'timebend_canyon',
    title: 'Ngarai Burung Jam Pasir',
    location: 'Timebend Canyon',
    artist: 'Fatima',
    icon: '🕊️',
    loreText: 'Tiga burung jam pasir ini membawa butiran cahaya emas agar jembatan masa lalu tidak pernah benar-benar padam.',
    hint: 'Kunjungi batu sketsa di sisi selatan Timebend Canyon.'
  },
  {
    id: 'sketch_lost_village',
    arcId: 'arc-03',
    zoneId: 'lost_village',
    title: 'Menara Chronos Senja',
    location: 'The Lost Village',
    artist: 'Kana',
    icon: '💙',
    loreText: 'Di bawah desa yang membeku ini membentang jaringan gua kristal tempat mural lima anak perempuan menanti untuk ditemukan.',
    hint: 'Temukan batu sketsa di sisi timur The Lost Village.'
  }
];

export const WORLD_ARCS = [
  {
    arcNum: 1,
    id: 'arc-01',
    title: 'The Secret of Whispering Woods',
    subtitle: 'THE BEGINNING',
    region: 'Whispering Woods',
    keyArtifact: 'Rahasia Liontin Cahaya',
    summary: 'Lima anak mengikuti kelinci putih Pip ke pintu pohon raksasa, menolong desa pepohonan, dan membebaskan rusa bercahaya Sylvain.',
    status: 'playable',
    mapPos: { x: 0.16, y: 0.68 },
    color: '#52B788'
  },
  {
    arcNum: 2,
    id: 'arc-02',
    title: 'The Mystery of Crystal Lake',
    subtitle: 'THE LAKE OF MEMORIES',
    region: 'Crystal Lake',
    keyArtifact: 'Crystal of Memories',
    summary: 'Danau kenangan memperlihatkan masa lalu hutan dan istana tenggelam yang menyimpan jejak asal mula gangguan bayangan.',
    status: 'playable',
    mapPos: { x: 0.30, y: 0.44 },
    color: '#5BC0EB'
  },
  {
    arcNum: 3,
    id: 'arc-03',
    title: 'The River of Lost Time',
    subtitle: 'THE FORBIDDEN RIVER',
    region: 'River of Lost Time',
    keyArtifact: 'Heart of the River',
    summary: 'Sungai yang mengalir melintasi waktu! Bersama Chronos, mereka berusaha memulihkan arus waktu dan mencegah kebangkitan Shadow King.',
    status: 'playable',
    mapPos: { x: 0.46, y: 0.66 },
    color: '#E8A85A'
  },
  {
    arcNum: 4,
    id: 'arc-04',
    title: 'The Whispering Caves',
    subtitle: 'THE UNDERGROUND KINGDOM',
    region: 'Whispering Caves',
    keyArtifact: 'Mural Lima Anak',
    summary: 'Di kerajaan gua kristal bawah tanah, mereka menemukan mural kuno yang meramalkan kedatangan lima anak perempuan jauh sebelum mereka lahir.',
    status: 'upcoming',
    mapPos: { x: 0.56, y: 0.34 },
    color: '#B8C0FF'
  },
  {
    arcNum: 5,
    id: 'arc-05',
    title: 'Land of Forgotten Creatures',
    subtitle: 'THE WILD KINGDOM',
    region: 'Forgotten Creatures',
    keyArtifact: 'Upgrade 5 Pusaka',
    summary: 'Menolong makhluk terlupakan dan membuka Upgrade 5 Pusaka: Shield of Courage, Compass of Wisdom, Star Bell, Pendant of Light, dan Blooming Charm.',
    status: 'upcoming',
    mapPos: { x: 0.71, y: 0.54 },
    color: '#FFADAD'
  },
  {
    arcNum: 6,
    id: 'arc-06',
    title: 'The Dark Forest',
    subtitle: 'THE DARKEST JOURNEY',
    region: 'The Dark Forest',
    keyArtifact: 'Rahasia Gerbang Terakhir',
    summary: 'Menembus hutan bayangan dengan liontin Kana sebagai sumber penerangan utama dan bertemu Shadow King.',
    status: 'upcoming',
    mapPos: { x: 0.85, y: 0.72 },
    color: '#8E7DBE'
  },
  {
    arcNum: 7,
    id: 'arc-07',
    title: 'The Secret of the First Light',
    subtitle: 'THE HIDDEN TRUTH',
    region: 'Celestial Sanctuary',
    keyArtifact: 'Kisah Penjaga Pertama',
    summary: 'Di pulau langit terungkap: Shadow King dahulu adalah penjaga pertama yang terluka dan bisa disembuhkan, bukan dihancurkan.',
    status: 'upcoming',
    mapPos: { x: 0.74, y: 0.22 },
    color: '#FFE066'
  },
  {
    arcNum: 8,
    id: 'arc-08',
    title: 'The Last Guardian',
    subtitle: 'THE FINAL ADVENTURE',
    region: 'Heart of the Forest',
    keyArtifact: 'The First Light',
    summary: 'Seluruh sekutu berkumpul! Lima anak bekerja sama memulihkan cahaya serta ingatan Shadow King dan menjadi Five Guardians.',
    status: 'upcoming',
    mapPos: { x: 0.44, y: 0.18 },
    color: '#F4C95D'
  }
];
