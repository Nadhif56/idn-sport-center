export default function NotFound() {
  return (
    <main className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <a className="brand" href="/" style={{ justifyContent: "center" }}>
          <span className="brand-mark">IDN</span>
          <span>Sport Center</span>
        </a>
        <h1>Halaman Tidak Ditemukan</h1>
        <p style={{ color: "var(--muted)", margin: 0 }}>
          Maaf, halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <a className="button button-primary" href="/">
          Kembali ke Beranda
        </a>
      </div>
    </main>
  );
}
