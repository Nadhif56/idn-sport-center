"use client";

import { useCallback, useEffect, useState } from "react";

type UserItem = {
  id: string;
  name: string;
  email: string;
  role_id: string;
  status: string;
  created_at: string;
};

type RoleItem = {
  id: string;
  name: string;
};

export default function UsersManager({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/roles", { cache: "no-store" }),
      ]);
      const usersData = await usersRes.json();
      const rolesData = await rolesRes.json();
      if (!usersRes.ok) throw new Error(usersData.error || "Gagal memuat user.");
      if (!rolesRes.ok) throw new Error(rolesData.error || "Gagal memuat role.");
      setUsers(usersData.users ?? []);
      setRoles(rolesData.roles ?? []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memuat data.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateUser(id: string, payload: { role_id?: string; status?: string }) {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui user.");
      setMessage({ type: "ok", text: "Data user berhasil diperbarui." });
      await loadData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memperbarui user.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(user: UserItem) {
    if (!window.confirm(`Hapus akun ${user.name} (${user.email})? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    setBusyId(user.id);
    setMessage(null);
    try {
      const res = await fetch("/api/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus user.");
      setMessage({ type: "ok", text: "User berhasil dihapus." });
      await loadData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menghapus user.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <section className="panel">
      <div className="panel-toolbar">
        <div>
          <label htmlFor="user-search" className="sr-only">Cari user</label>
          <input
            id="user-search"
            type="search"
            placeholder="Cari nama atau email..."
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
        <p className="empty-state">Memuat data user...</p>
      ) : filtered.length === 0 ? (
        <p className="empty-state">Belum ada user yang cocok dengan pencarian.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.name}</strong>
                      {isSelf && <span className="badge badge-info">Anda</span>}
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <select
                        aria-label={`Role untuk ${user.name}`}
                        value={user.role_id}
                        disabled={busyId === user.id || isSelf}
                        onChange={(e) => updateUser(user.id, { role_id: e.target.value })}
                      >
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${user.status === "active" ? "badge-ok" : "badge-muted"}`}>
                        {user.status === "active" ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="table-actions">
                      <button
                        type="button"
                        className="btn-sm"
                        disabled={busyId === user.id || isSelf}
                        onClick={() =>
                          updateUser(user.id, {
                            status: user.status === "active" ? "inactive" : "active",
                          })
                        }
                      >
                        {user.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-danger"
                        disabled={busyId === user.id || isSelf}
                        onClick={() => deleteUser(user)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
