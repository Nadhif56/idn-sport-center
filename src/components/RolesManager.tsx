"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type RoleItem = {
  id: string;
  name: string;
  description: string;
  permissions: string;
  is_system: boolean;
};

export default function RolesManager() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState("news.read");
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/roles", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat role.");
      setRoles(data.roles ?? []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memuat role.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setPermissions("news.read");
  }

  function startEdit(role: RoleItem) {
    setEditingId(role.id);
    setName(role.name);
    setDescription(role.description);
    setPermissions(role.permissions);
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId
        ? { id: editingId, name, description, permissions }
        : { name, description, permissions };
      const res = await fetch("/api/roles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan role.");
      setMessage({ type: "ok", text: editingId ? "Role berhasil diperbarui." : "Role baru berhasil dibuat." });
      resetForm();
      await loadRoles();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menyimpan role.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(role: RoleItem) {
    if (!window.confirm(`Hapus role "${role.name}"?`)) return;
    setMessage(null);
    try {
      const res = await fetch("/api/roles", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: role.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus role.");
      setMessage({ type: "ok", text: "Role berhasil dihapus." });
      await loadRoles();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menghapus role.",
      });
    }
  }

  return (
    <div className="stack-lg">
      <section className="panel">
        <h2>{editingId ? "Ubah Role" : "Tambah Role Baru"}</h2>
        <form className="dashboard-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div>
              <label htmlFor="role-name">Nama Role</label>
              <input
                id="role-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="mis. editor"
                minLength={2}
                required
              />
            </div>
            <div>
              <label htmlFor="role-perms">Permissions</label>
              <input
                id="role-perms"
                value={permissions}
                onChange={(e) => setPermissions(e.target.value)}
                placeholder="news.read, news.write"
              />
            </div>
          </div>
          <div>
            <label htmlFor="role-desc">Deskripsi</label>
            <input
              id="role-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat peran ini"
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Role"}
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
        <h2>Daftar Role</h2>
        {loading ? (
          <p className="empty-state">Memuat daftar role...</p>
        ) : roles.length === 0 ? (
          <p className="empty-state">Belum ada role.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Deskripsi</th>
                  <th>Permissions</th>
                  <th>Tipe</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td><strong>{role.name}</strong></td>
                    <td>{role.description || "-"}</td>
                    <td><code>{role.permissions || "-"}</code></td>
                    <td>
                      <span className={`badge ${role.is_system ? "badge-info" : "badge-muted"}`}>
                        {role.is_system ? "Sistem" : "Kustom"}
                      </span>
                    </td>
                    <td className="table-actions">
                      {!role.is_system ? (
                        <>
                          <button type="button" className="btn-sm" onClick={() => startEdit(role)}>
                            Ubah
                          </button>
                          <button type="button" className="btn-sm btn-danger" onClick={() => handleDelete(role)}>
                            Hapus
                          </button>
                        </>
                      ) : (
                        <span className="muted-text">Terkunci</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
