"use client";

import { useCallback, useEffect, useState } from "react";

type RegistrationItem = {
  id: string;
  name: string;
  phone: string;
  sport: string;
  message: string;
  status: string;
  created_at: string;
};

function toWhatsAppUrl(phone: unknown, name: string, sport: string) {
  let digits = String(phone ?? "").replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  const text = encodeURIComponent(
    `Assalamu'alaikum ${name}, kami dari tim IDN Sport Center menindaklanjuti pendaftaran cabang olahraga ${sport}.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export default function RegistrationsManager() {
  const [items, setItems] = useState<RegistrationItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/registrations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat pendaftaran.");
      setItems(data.registrations ?? []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memuat pendaftaran.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateStatus(id: string, status: string) {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui status.");
      setMessage({ type: "ok", text: "Status pendaftaran diperbarui." });
      await loadData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memperbarui status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item: RegistrationItem) {
    if (!window.confirm(`Hapus pendaftaran dari ${item.name}?`)) return;
    setBusyId(item.id);
    setMessage(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus pendaftaran.");
      setMessage({ type: "ok", text: "Data pendaftaran dihapus." });
      await loadData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menghapus pendaftaran.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.sport.toLowerCase().includes(q)
    );
  });

  return (
    <section className="panel">
      <div className="panel-toolbar">
        <div>
          <label htmlFor="reg-search" className="sr-only">Cari pendaftar</label>
          <input
            id="reg-search"
            type="search"
            placeholder="Cari nama, nomor, atau cabang..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <button type="button" className="button button-secondary" onClick={loadData} disabled={loading}>
          Muat Ulang
        </button>
      </div>

      {message && (
        <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? "form-error" : "form-success"}>
          {message.text}
        </p>
      )}

      {loading ? (
        <p className="empty-state">Memuat data pendaftaran...</p>
      ) : filtered.length === 0 ? (
        <p className="empty-state">Belum ada pendaftaran masuk.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama &amp; Pesan</th>
                <th>No. Ponsel</th>
                <th>Cabang</th>
                <th>Status</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    {item.message && <div className="muted-text">{item.message}</div>}
                  </td>
                  <td>{item.phone}</td>
                  <td><span className="badge badge-info">{item.sport}</span></td>
                  <td>
                    <select
                      aria-label={`Status pendaftaran ${item.name}`}
                      value={item.status || "baru"}
                      disabled={busyId === item.id}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                    >
                      <option value="baru">Baru</option>
                      <option value="dihubungi">Sudah Dihubungi</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </td>
                  <td>{item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID") : "-"}</td>
                  <td className="table-actions">
                    {toWhatsAppUrl(item.phone, item.name, item.sport) ? (
                      <a
                        className="btn-sm"
                        href={toWhatsAppUrl(item.phone, item.name, item.sport) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Hubungi WA
                      </a>
                    ) : (
                      <span className="btn-sm" aria-disabled="true">Nomor kosong</span>
                    )}
                    <button
                      type="button"
                      className="btn-sm btn-danger"
                      disabled={busyId === item.id}
                      onClick={() => deleteItem(item)}
                    >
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
  );
}
