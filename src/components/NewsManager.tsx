"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";

type NewsItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail_path: string;
  status: string;
  created_at: string;
};

export default function NewsManager() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [thumbnailPath, setThumbnailPath] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [previewItem, setPreviewItem] = useState<NewsItem | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news?scope=admin", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat berita.");
      setItems(data.news ?? []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memuat berita.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setExcerpt("");
    setContent("");
    setThumbnailPath("");
    setStatus("published");
  }

  function startEdit(item: NewsItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setExcerpt(item.excerpt);
    setContent(item.content);
    setThumbnailPath(item.thumbnail_path || "");
    setStatus(item.status === "published" ? "published" : "draft");
    setMessage(null);
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah gambar.");
      setThumbnailPath(data.path);
      setMessage({ type: "ok", text: "Gambar berhasil diunggah." });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal mengunggah gambar.",
      });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        title,
        excerpt,
        content,
        thumbnail_path: thumbnailPath,
        status,
      };
      const res = await fetch("/api/news", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan berita.");
      setMessage({ type: "ok", text: editingId ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan." });
      resetForm();
      await loadNews();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menyimpan berita.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: NewsItem) {
    if (!window.confirm(`Hapus berita "${item.title}"?`)) return;
    setMessage(null);
    try {
      const res = await fetch("/api/news", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus berita.");
      setMessage({ type: "ok", text: "Berita berhasil dihapus." });
      if (editingId === item.id) resetForm();
      await loadNews();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menghapus berita.",
      });
    }
  }

  return (
    <div className="stack-lg">
      <section className="panel">
        <h2>{editingId ? "Ubah Berita" : "Tulis Berita Baru"}</h2>
        <form className="dashboard-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div>
              <label htmlFor="news-title">Judul Berita</label>
              <input
                id="news-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                minLength={3}
                required
              />
            </div>
            <div>
              <label htmlFor="news-status">Status</label>
              <select
                id="news-status"
                value={status}
                onChange={(e) => setStatus(e.target.value === "published" ? "published" : "draft")}
              >
                <option value="published">Published (Tampil di website)</option>
                <option value="draft">Draft (Disimpan sementara)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="news-excerpt">Ringkasan Singkat (opsional)</label>
            <input
              id="news-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1-2 kalimat untuk kartu berita"
            />
          </div>

          <div>
            <label htmlFor="news-content">Isi Berita</label>
            <textarea
              id="news-content"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="news-thumb">Thumbnail (JPG, PNG, atau WebP, maks. 3 MB)</label>
            <input
              id="news-thumb"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            {uploading && <p className="muted-text">Mengunggah gambar...</p>}
            {thumbnailPath && (
              <div className="thumb-preview">
                <img src={thumbnailPath} alt="Pratinjau thumbnail berita" />
                <button type="button" className="btn-sm" onClick={() => setThumbnailPath("")}>
                  Hapus Thumbnail
                </button>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="button button-primary" disabled={saving || uploading}>
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Berita"}
            </button>
            {editingId && (
              <button type="button" className="button button-secondary" onClick={resetForm}>
                Batal
              </button>
            )}
          </div>
        </form>
        {message && (
          <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? "form-error" : "form-success"}>
            {message.text}
          </p>
        )}
      </section>

      <section className="panel">
        <h2>Daftar Berita</h2>
        {loading ? (
          <p className="empty-state">Memuat daftar berita...</p>
        ) : items.length === 0 ? (
          <p className="empty-state">Belum ada berita di spreadsheet. Silakan buat berita pertama Anda.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="muted-text">{item.excerpt}</div>
                    </td>
                    <td>
                      <span className={`badge ${item.status === "published" ? "badge-ok" : "badge-muted"}`}>
                        {item.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>{item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID") : "-"}</td>
                    <td className="table-actions">
                      <button type="button" className="btn-sm" onClick={() => setPreviewItem(item)}>
                        Pratinjau
                      </button>
                      <button type="button" className="btn-sm" onClick={() => startEdit(item)}>
                        Ubah
                      </button>
                      <button type="button" className="btn-sm btn-danger" onClick={() => handleDelete(item)}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {previewItem && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="preview-title">
          <div className="modal-card">
            <div className="modal-head">
              <h3 id="preview-title">{previewItem.title}</h3>
              <button type="button" className="btn-sm" onClick={() => setPreviewItem(null)}>
                Tutup
              </button>
            </div>
            {previewItem.thumbnail_path && (
              <img className="modal-image" src={previewItem.thumbnail_path} alt={previewItem.title} />
            )}
            <p className="modal-body">{previewItem.content}</p>
          </div>
        </div>
      )}
    </div>
  );
}
