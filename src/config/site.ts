export const siteConfig = {
  name: "IDN Sport",
  shortName: "Sport",
  field: "Pendidikan olahraga",
  description:
    "Bangun fisik kuat dan mental juara di IDN Boarding School dengan pembinaan terarah dan berprestasi.",
  about:
    "IDN Sport Center membina siswa untuk menjadikan olahraga sebagai bagian dari pendidikan karakter. Pembinaan terstruktur mencakup latihan rutin, kompetisi, kebugaran, dan mental juara.",
  address: "IDN Sport Center, Jl. Raya PLPD Cipongkor Bogor",
  email: "info@idnsport.com",
  phone: "0812-3456-7890",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.9715070981206!2d107.03813557085871!3d-6.525282301148392!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69bc6e5be3d9bd%3A0x6b9881dabd801476!2sSMK%20IDN%20Boarding%20School!5e0!3m2!1sid!2sid!4v1796264698937!5m2!1sid!2sid",
};

export const services = [
  {
    title: "Pembinaan Prestasi",
    text: "Program latihan dan kompetisi untuk siswa berbakat.",
    icon: "prestasi",
  },
  {
    title: "Jadwal Terstruktur",
    text: "Latihan rutin, terukur, dan dipantau pelatih.",
    icon: "jadwal",
  },
  {
    title: "Sportivitas dan Akhlak",
    text: "Pembiasaan disiplin, sportif, dan bertanggung jawab.",
    icon: "akhlak",
  },
];

export const newsItems: {
  category: string;
  title: string;
  excerpt: string;
  date: string;
  thumbnail_path?: string;
  thumbnail_position?: string;
}[] = [
  {
    category: "Berita",
    title: "Tim Futsal IDN Juara Turnamen Pelajar",
    excerpt: "Garis prestasi panjang dari tim pelajar dengan dukungan latihan.",
    date: "18 Juli 2026",
    thumbnail_path: "/images/news-futsal-juara.jpg",
    thumbnail_position: "center 58%",
  },
  {
    category: "Prestasi",
    title: "Pekan Olahraga Siswa Sesi Kedua",
    excerpt: "Laporan perkembangan atlet muda dalam kompetisi internal.",
    date: "12 Juli 2026",
    thumbnail_path: "/images/news-pekan-olahraga.jpg",
    thumbnail_position: "center 28%",
  },
  {
    category: "Berita",
    title: "Lapangan Basket Baru Siap Digunakan",
    excerpt: "Fasilitas baru mendukung pembinaan siswa setiap minggunya.",
    date: "5 Juli 2026",
    thumbnail_path: "/images/news-lapangan-basket.jpg",
  },
];
