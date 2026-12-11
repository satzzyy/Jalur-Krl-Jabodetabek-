/* Data lintas Commuter Line Jabodetabek.
   Disusun dari rangkuman publik (Traveloka / tiket.com, 2026), bukan dari API resmi.
   Urutan stasiun mengikuti arah yang umum dipakai penumpang. */
window.JALUR = {
  lines: [
    {
      id: "bogor",
      name: "Bogor",
      color: "#E23B2F",
      ink: "#7A1C16",
      blurb: "Lintas terpanjang dan tersibuk. Membelah kota dari utara ke selatan, lalu bercabang di Citayam.",
      note: "Dari Citayam ada dua cabang: Bogor dan Nambo.",
      branches: [
        { id: "kota", name: "Jakarta Kota → Manggarai", stations: ["Jakarta Kota", "Jayakarta", "Mangga Besar", "Sawah Besar", "Juanda", "Gondangdia", "Cikini", "Manggarai"] },
        { id: "selatan", name: "Manggarai → Citayam", stations: ["Manggarai", "Tebet", "Cawang", "Duren Kalibata", "Pasar Minggu Baru", "Pasar Minggu", "Tanjung Barat", "Lenteng Agung", "Universitas Pancasila", "Universitas Indonesia", "Pondok Cina", "Depok Baru", "Depok", "Citayam"] },
        { id: "bogor", name: "Citayam → Bogor", stations: ["Citayam", "Bojong Gede", "Cilebut", "Bogor"] },
        { id: "nambo", name: "Citayam → Nambo", stations: ["Citayam", "Pondok Rajeg", "Cibinong", "Nambo"] }
      ]
    },
    {
      id: "cikarang",
      name: "Cikarang",
      color: "#1C6DD0",
      ink: "#0E3A73",
      blurb: "Lintas lingkar sisi timur. Menghubungkan Cikarang, Bekasi, Jatinegara, Manggarai, hingga Kampung Bandan.",
      note: "Banyak perjalanan lintas timur berpindah di Manggarai atau Jatinegara.",
      branches: [
        { id: "timur", name: "Cikarang → Jatinegara", stations: ["Cikarang", "Metland Telaga Murni", "Cibitung", "Tambun", "Bekasi Timur", "Bekasi", "Kranji", "Cakung", "Klender Baru", "Buaran", "Klender", "Jatinegara"] },
        { id: "tengah", name: "Jatinegara → Tanah Abang", stations: ["Jatinegara", "Matraman", "Manggarai", "Sudirman", "Karet", "Tanah Abang"] },
        { id: "utara", name: "Jatinegara → Kampung Bandan", stations: ["Jatinegara", "Pondok Jati", "Kramat", "Gang Sentiong", "Pasar Senen", "Kemayoran", "Rajawali", "Kampung Bandan"] },
        { id: "barat", name: "Kampung Bandan → Duri", stations: ["Kampung Bandan", "Angke", "Duri"] }
      ]
    },
    {
      id: "rangkas",
      name: "Rangkasbitung",
      color: "#1F8A4C",
      ink: "#0E4A28",
      blurb: "Koridor barat daya. Mengantar Serpong, BSD, dan Banten ke Tanah Abang.",
      note: "Pertemuan dengan lintas Bogor ada di Tanah Abang.",
      branches: [
        { id: "utama", name: "Tanah Abang → Rangkasbitung", stations: ["Tanah Abang", "Palmerah", "Kebayoran", "Pondok Ranji", "Jurangmangu", "Sudimara", "Rawa Buntu", "Serpong", "Cisauk", "Cicayur", "Parung Panjang", "Cilejit", "Daru", "Tenjo", "Tigaraksa", "Cikoya", "Maja", "Citeras", "Rangkasbitung"] }
      ]
    },
    {
      id: "tangerang",
      name: "Tangerang",
      color: "#A15C2F",
      ink: "#5C3114",
      blurb: "Lintas pendek sisi barat. Menghubungkan Kota Tangerang ke Duri, lalu lanjut ke jaringan kota.",
      note: "Pertemuan dengan lintas Cikarang ada di Duri.",
      branches: [
        { id: "utama", name: "Duri → Tangerang", stations: ["Duri", "Grogol", "Pesing", "Taman Kota", "Bojong Indah", "Rawa Buaya", "Kalideres", "Poris", "Batu Ceper", "Tanah Tinggi", "Tangerang"] }
      ]
    },
    {
      id: "priok",
      name: "Tanjung Priok",
      color: "#C43B78",
      ink: "#6E1B40",
      blurb: "Lintas terpendek. Menghubungkan kawasan pelabuhan ke Jakarta Kota lewat Kampung Bandan.",
      note: "Frekuensinya paling jarang di antara kelima lintas.",
      branches: [
        { id: "utama", name: "Jakarta Kota → Tanjung Priok", stations: ["Jakarta Kota", "Kampung Bandan", "Ancol", "Tanjung Priok"] }
      ]
    }
  ],
  hubs: [
    { name: "Manggarai", role: "Simpul terbesar. Hampir semua perjalanan lintas kawasan berpindah di sini." },
    { name: "Tanah Abang", role: "Pertemuan lintas Bogor dan Rangkasbitung." },
    { name: "Duri", role: "Pertemuan lintas Tangerang dan Cikarang." },
    { name: "Jatinegara", role: "Simpul sisi timur, pintu masuk lintas Cikarang." },
    { name: "Kampung Bandan", role: "Pertemuan lintas Cikarang dan Tanjung Priok." }
  ],
  fare: {
    baseKm: 25,
    baseRp: 3000,
    stepKm: 10,
    stepRp: 1000,
    basis: "Keputusan Menteri Perhubungan Nomor 354 Tahun 2020. Belum ada perubahan skema per April 2026."
  },
  /* Petunjuk pindah di stasiun transit. Disusun dari pola layanan yang dipublikasikan
     KAI Commuter (switch over Manggarai 2023 dan Tanah Abang 2025). Nomor peron
     berubah tiap ada pekerjaan jalur, jadi tidak ditulis angka tetap. */
  transfers: {
    "Manggarai": {
      "bogor>cikarang": ["Turun. Lintas Bogor berhenti di lantai atas.", "Turun eskalator atau tangga ke lantai dasar.", "Naik kereta yang papannya bertuliskan Cikarang, Bekasi, atau Kampung Bandan."],
      "cikarang>bogor": ["Turun. Lintas Cikarang berhenti di lantai dasar.", "Naik eskalator atau tangga ke lantai atas.", "Naik kereta yang papannya bertuliskan Bogor, Depok, atau Jakarta Kota."]
    },
    "Tanah Abang": {
      "cikarang>rangkas": ["Turun di peron lintas Cikarang.", "Seberang lewat jembatan penyeberangan.", "Naik kereta bertuliskan Rangkasbitung atau Serpong."],
      "rangkas>cikarang": ["Turun.", "Ke arah Manggarai biasanya tidak perlu ganti peron.", "Ke arah Angke atau Kampung Bandan, seberang lewat jembatan penyeberangan."]
    },
    "Duri": {
      "cikarang>tangerang": ["Turun.", "Pindah ke peron keberangkatan Tangerang.", "Naik kereta yang papannya bertuliskan Tangerang."] ,
      "tangerang>cikarang": ["Turun dari kereta Tangerang.", "Pindah ke peron lintas Cikarang.", "Pilih kereta sesuai tujuan: Kampung Bandan atau Manggarai."]
    },
    "Jatinegara": {
      "cikarang>cikarang": ["Anda tetap di lintas Cikarang, hanya berganti arah.", "Turun, lalu cari peron yang tujuannya sesuai hasil di atas.", "Jangan naik kereta yang berangkat balik ke tempat Anda naik tadi."]
    },
    "Kampung Bandan": {
      "cikarang>priok": ["Turun dari lintas Cikarang.", "Pindah ke peron Tanjung Priok.", "Keretanya jarang — cek papan keberangkatan dulu sebelum menunggu."],
      "priok>cikarang": ["Turun dari kereta Tanjung Priok.", "Pindah ke peron lintas Cikarang.", "Naik kereta yang tujuannya sesuai hasil di atas."]
    },
    "Jakarta Kota": {
      "bogor>priok": ["Turun. Ini ujung lintas Bogor.", "Pindah ke peron Tanjung Priok, masih di stasiun yang sama.", "Naik kereta bertuliskan Tanjung Priok."] ,
      "priok>bogor": ["Turun dari kereta Tanjung Priok.", "Pindah ke peron Bogor.", "Naik kereta bertuliskan Bogor atau Depok."]
    }
  }
};
