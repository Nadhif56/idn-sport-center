"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import type { SessionUser } from "@/lib/session";

export type PublicNewsItem = {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  thumbnail_path?: string;
  thumbnail_position?: string;
};

export type PublicRegistrationItem = {
  id: string;
  name: string;
  sport: string;
  status: string;
  created_at: string;
};

function Icon({ name }: { name: string }) {
  if (name === "menu") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    );
  }
  if (name === "futsal" || name === "basket" || name === "volly") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {name === "futsal" && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="m12 7 4.7 3.4-1.8 5.5H9.1l-1.8-5.5L12 7Z" />
            <path d="M12 7V3M16.7 10.4l3.8-1.2M14.9 15.9l2.4 3.2M9.1 15.9l-2.4 3.2M7.3 10.4l-3.8-1.2" />
          </>
        )}
        {name === "basket" && (
          <>
            <path d="M8 3h8v4H8zM10 7v12M14 7v12M8 12h8" />
            <path d="M6 14h12v6H6zM9 17h6" />
          </>
        )}
        {name === "volly" && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9M12 3c-3 3-4 6-4 9s1 6 4 9" />
          </>
        )}
      </svg>
    );
  }
  if (name === "renang") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="15" cy="7" r="2" />
        <path d="M7 10l4-2 3 4h4M11 8l-3 5 4 2M3 16c2-2 4 2 6 0s4 2 6 0 4 2 6 0M3 20c2-2 4 2 6 0s4 2 6 0 4 2 6 0" />
      </svg>
    );
  }
  if (name === "panahan") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19 19 5M15 5h4v4M4 8c0 7 5 12 12 12M4 8V4h4" />
        <path d="m7 17 3-1-2-2-1 3Z" />
      </svg>
    );
  }
  if (name === "badminton") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m14 14 6-6M17 5l3 3M13 15l-4 6M10 15l-3-3 5-5 3 3-5 5Z" />
        <path d="m7 12-3 3 5 5 3-3M6 9l3-3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === "prestasi" && (
        <><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" /></>
      )}
      {name === "jadwal" && (
        <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /><path d="M8 14h3v3H8z" /></>
      )}
      {name === "akhlak" && (
        <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>
      )}
    </svg>
  );
}

export default function LandingPageClient({
  session,
  news,
  initialRegistrations,
}: {
  session: SessionUser | null;
  news: PublicNewsItem[];
  initialRegistrations: PublicRegistrationItem[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [regStatus, setRegStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [registrations, setRegistrations] = useState<PublicRegistrationItem[]>(initialRegistrations);
  const [sportFilter, setSportFilter] = useState("Semua");
  const [activeArticle, setActiveArticle] = useState<PublicNewsItem | null>(null);

  const filteredRegistrations =
    sportFilter === "Semua"
      ? registrations
      : registrations.filter((item) => item.sport === sportFilter);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    window.location.reload();
  }

  return (
    <>
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#beranda" aria-label="IDN Sport beranda">
            <span className="brand-mark">IDN</span>
            <span>{siteConfig.shortName} Center</span>
          </a>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name="menu" />
          </button>
          <nav id="main-navigation" className={menuOpen ? "nav-open" : ""} aria-label="Navigasi utama">
            <a href="#beranda" onClick={() => setMenuOpen(false)}>Beranda</a>
            <a href="#tentang" onClick={() => setMenuOpen(false)}>Tentang</a>
            <a href="#pelayanan" onClick={() => setMenuOpen(false)}>Galeri</a>
            <a href="#daftar" onClick={() => setMenuOpen(false)}>Daftar</a>
            <a href="#lokasi" onClick={() => setMenuOpen(false)}>Kontak</a>
            {session ? (
              <>
                {session.role === "admin" ? (
                  <a className="nav-login" href="/dashboard" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </a>
                ) : (
                  <span className="nav-user">Halo, {session.name}</span>
                )}
                <button type="button" className="nav-logout" onClick={handleLogout}>
                  Keluar
                </button>
              </>
            ) : (
              <a className="nav-login" href="/login" onClick={() => setMenuOpen(false)}>
                Login
              </a>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section id="beranda" className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span /> Pusat Olahraga Santri</p>
              <h1>Bangun Fisik Kuat dan Mental Juara di IDN Boarding School</h1>
              <p>{siteConfig.description}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#daftar">Daftar Sekarang</a>
                <a className="button button-secondary" href="#pelayanan">Lihat Cabang Olahraga</a>
              </div>
              <dl className="stats" aria-label="Statistik IDN Sport">
                <div><dt>6</dt><dd>Cabang Olahraga</dd></div>
                <div><dt>300+</dt><dd>Siswa Aktif</dd></div>
                <div><dt>12+</dt><dd>Prestasi</dd></div>
              </dl>
            </div>
            <div className="hero-art" role="img" aria-label="Foto fasilitas lapangan IDN Sport">
              <span className="art-label">Dibina dengan latihan terarah</span>
              <div className="floating-card">
                <strong>Fasilitas Lengkap</strong>
                <small>Lapangan, gym, dan ruangan latihan</small>
              </div>
            </div>
          </div>
        </section>

        <section id="tentang" className="section">
          <div className="container split">
            <div className="about-visual" role="img" aria-label="Foto Tim Olahraga IDN">
              <div className="visual-block">
                <div className="visual-tag">
                  <span className="visual-tag-badge">IDN Sport Center</span>
                  <strong>Tim Olahraga IDN</strong>
                  <small>Solid, disiplin, dan siap berprestasi</small>
                </div>
              </div>
            </div>
            <div>
              <p className="section-kicker">Tentang Kami</p>
              <h2>Wadah Pembinaan Olahraga Santri</h2>
              <p>{siteConfig.about}</p>
              <ul className="check-list">
                <li>Pembinaan konsisten dari pelatih berpengalaman</li>
                <li>Jadwal terintegrasi dengan kegiatan sekolah</li>
                <li>Membentuk karakter, disiplin, dan sportivitas</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="pelayanan" className="section section-soft">
          <div className="container">
            <p className="section-kicker">Galang Olahraga</p>
            <h2>Pilih Cabang Olahraga Sesuai Minat Kamu</h2>
            <p className="section-lead">Semua cabang dibina oleh pelatih berkompeten dan memiliki jadwal latihan rutin.</p>
            <div className="service-grid">
              {[
                ["Futsal", "futsal", "Latihan untuk mempertajam strategi tim dan stamina."],
                ["Basket", "basket", "Latihan lay-up, tembakan, dan pola kerja sama tim."],
                ["Renang", "renang", "Teknik dasar hingga lanjutan untuk siswa."],
                ["Panahan", "panahan", "Fokus pada konsentrasi dan teknik panahan."],
                ["Badminton", "badminton", "Latihan footwork, servis, dan partai kompetitif."],
                ["Volly", "volly", "Latihan smash, passing, dan koordinasi tim."],
              ].map(([title, icon, text]) => (
                <article className="service-card" key={title}>
                  <div className="service-icon" aria-hidden="true"><Icon name={icon} /></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <button type="button" onClick={() => document.querySelector("#daftar")?.scrollIntoView({ behavior: "smooth" })}>Daftar sekarang</button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Berita dan Prestasi</p>
                <h2>Kabar Terbaru dari Lapangan</h2>
              </div>
              <a href="#berita">Lihat semua berita</a>
            </div>
            <div id="berita" className="news-grid">
              {news.map((item) => (
                <article className="news-card" key={item.id}>
                  <div
                    className="news-image"
                    style={
                      item.thumbnail_path
                        ? {
                            backgroundImage: `url("${item.thumbnail_path}")`,
                            backgroundPosition: item.thumbnail_position ?? "center",
                          }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    <span>{item.category}</span>
                  </div>
                  <p className="news-meta">{item.category} <span>•</span> {item.date}</p>
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <button
                    type="button"
                    className="news-read-btn"
                    onClick={() => setActiveArticle(item)}
                    aria-label={`Baca ${item.title}`}
                  >
                    Baca selengkapnya
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="daftar" className="section section-soft">
          <div className="container registration-grid">
            <div>
              <p className="section-kicker">Hubungi Kami</p>
              <h2>Siap Bergabung dengan IDN Sport Center?</h2>
              <p>Isi formulir pendaftaran awal. Tim kami akan menghubungi Anda untuk informasi jadwal dan pembinaan lebih lanjut.</p>
            </div>
            <form
              className="registration-form"
              onSubmit={async (event) => {
                event.preventDefault();
                const formElement = event.currentTarget;
                setSubmitting(true);
                setRegStatus(null);
                const formData = new FormData(formElement);
                try {
                  const res = await fetch("/api/registrations", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(Object.fromEntries(formData)),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setRegStatus({ type: "error", text: data.error || "Gagal mengirim pendaftaran." });
                  } else {
                    setRegStatus({
                      type: "ok",
                      text: "Terima kasih! Pendaftaran Anda sudah tersimpan. Tim IDN Sport akan segera menghubungi Anda.",
                    });
                    formElement.reset();
                    const listRes = await fetch("/api/registrations?scope=public", { cache: "no-store" });
                    if (listRes.ok) {
                      const listData = await listRes.json();
                      setRegistrations(listData.registrations ?? []);
                    }
                  }
                } catch {
                  setRegStatus({
                    type: "error",
                    text: "Tidak dapat terhubung ke server. Silakan coba lagi.",
                  });
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <label htmlFor="name">Nama lengkap</label>
              <input id="name" name="name" type="text" placeholder="Nama siswa" minLength={2} required />
              <label htmlFor="phone">Nomor ponsel</label>
              <input id="phone" name="phone" type="tel" placeholder="Contoh: 0812..." required />
              <label htmlFor="sport">Pilih cabang olahraga</label>
              <select id="sport" name="sport" defaultValue="" required>
                <option value="" disabled>Pilih cabang olahraga</option>
                {["Futsal", "Basket", "Renang", "Panahan", "Badminton", "Volly"].map((sport) => (
                  <option key={sport}>{sport}</option>
                ))}
              </select>
              <label htmlFor="message">Pesan</label>
              <textarea id="message" name="message" rows={4} placeholder="Pesan Anda" />
              <button className="button button-primary" type="submit" disabled={submitting}>
                {submitting ? "Mengirim..." : "Kirim Pendaftaran"}
              </button>
              {regStatus && (
                <p
                  className={regStatus.type === "error" ? "form-status form-status-error" : "form-status"}
                  role={regStatus.type === "error" ? "alert" : "status"}
                >
                  {regStatus.text}
                </p>
              )}
            </form>
          </div>

          <div className="container public-registrations">
            <div className="public-reg-head">
              <div>
                <h3>Siswa yang Sudah Mendaftar ({filteredRegistrations.length})</h3>
                <p className="muted-text">Daftar pendaftar terbaru (nomor ponsel disembunyikan demi privasi).</p>
              </div>
              <div>
                <label htmlFor="public-sport-filter" className="sr-only">Filter cabang olahraga</label>
                <select
                  id="public-sport-filter"
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="public-filter-select"
                >
                  <option value="Semua">Semua Cabang</option>
                  {["Futsal", "Basket", "Renang", "Panahan", "Badminton", "Volly"].map((sport) => (
                    <option key={sport} value={sport}>{sport}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredRegistrations.length === 0 ? (
              <p className="empty-state">Belum ada siswa yang mendaftar untuk kategori ini.</p>
            ) : (
              <div className="table-wrap public-reg-table">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Siswa</th>
                      <th>Cabang Olahraga</th>
                      <th>Status</th>
                      <th>Tanggal Daftar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRegistrations.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.name}</strong></td>
                        <td><span className="badge badge-info">{item.sport}</span></td>
                        <td>
                          <span className={`badge ${item.status === "selesai" ? "badge-ok" : "badge-muted"}`}>
                            {item.status === "dihubungi"
                              ? "Sudah Dihubungi"
                              : item.status === "selesai"
                                ? "Selesai"
                                : "Terdaftar"}
                          </span>
                        </td>
                        <td>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section id="lokasi" className="section">
          <div className="container location-grid">
            <div>
              <p className="section-kicker">Lokasi Kami</p>
              <h2>{siteConfig.name} Center</h2>
              <address>{siteConfig.address}</address>
            </div>
            <iframe
              src={siteConfig.mapEmbed}
              title="Lokasi SMK IDN Boarding School"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand brand-footer" href="#beranda"><span className="brand-mark">IDN</span><span>Sport Center</span></a>
            <p>Pusat pengembangan fisik dan karakter siswa melalui olahraga yang terarah.</p>
          </div>
          <div><h2>Navigasi</h2><a href="#beranda">Beranda</a><a href="#tentang">Tentang</a><a href="#pelayanan">Galeri</a><a href="#daftar">Daftar</a></div>
          <div><h2>Cabang</h2>{["Futsal", "Basket", "Renang", "Panahan"].map((sport) => <a href="#pelayanan" key={sport}>{sport}</a>)}</div>
          <div><h2>Kontak</h2><address>{siteConfig.address}</address></div>
        </div>
        <div className="container copyright">© 2026 {siteConfig.name} Center. All rights reserved.</div>
      </footer>

      {activeArticle && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="article-modal-title">
          <div className="modal-card">
            <div className="modal-head">
              <div>
                <p className="news-meta">{activeArticle.category} • {activeArticle.date}</p>
                <h3 id="article-modal-title">{activeArticle.title}</h3>
              </div>
              <button type="button" className="btn-sm" onClick={() => setActiveArticle(null)}>
                Tutup
              </button>
            </div>
            {activeArticle.thumbnail_path && (
              <img
                className="modal-image"
                src={activeArticle.thumbnail_path}
                alt={activeArticle.title}
                style={
                  activeArticle.thumbnail_position
                    ? { objectPosition: activeArticle.thumbnail_position }
                    : undefined
                }
              />
            )}
            <p className="modal-body">{activeArticle.content}</p>
          </div>
        </div>
      )}
    </>
  );
}
