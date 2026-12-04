"use client";

import { FormEvent, useState } from "react";

export default function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus({ type: "error", text: data.error || "Gagal mengganti password." });
      } else {
        setStatus({ type: "ok", text: "Password berhasil diperbarui." });
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch {
      setStatus({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="change-password-heading">
      <h2 id="change-password-heading">Keamanan Akun &amp; Ganti Password</h2>
      <p className="panel-lead">
        Jika masih memakai password awal (<code>123456</code>), segera ganti sebelum website dipublikasikan.
      </p>
      <form className="dashboard-form inline-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="currentPassword">Password Saat Ini</label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="newPassword">Password Baru (min. 6 karakter)</label>
          <input
            id="newPassword"
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-actions">
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan Password"}
          </button>
        </div>
      </form>
      {status && (
        <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "form-error" : "form-success"}>
          {status.text}
        </p>
      )}
    </section>
  );
}
