"use client";

import { FormEvent, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Permintaan gagal.");
      } else {
        window.location.href =
          mode === "register" || data.role === "user" ? "/" : "/dashboard";
      }
    } catch {
      setMessage("Tidak dapat terhubung ke server. Pastikan aplikasi sedang berjalan, lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <ThemeToggle />
      <form className="auth-card animate__animated animate__fadeInUp animate__faster" onSubmit={submit}>
        <a className="brand" href="/"><span className="brand-mark">IDN</span><span>Sport Center</span></a>
        <h1>{mode === "login" ? "Masuk" : "Daftar Akun"}</h1>
        {mode === "register" && (
          <>
            <label htmlFor="name">Nama lengkap</label>
            <input id="name" name="name" autoComplete="name" minLength={2} required />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={6}
          required
        />
        {message && <p role="alert" className="auth-error animate__animated animate__headShake animate__faster">{message}</p>}
        <button className="button button-primary" disabled={loading} type="submit">
          {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
        </button>
        <button
          className="auth-switch"
          type="button"
          onClick={() => {
            setMessage("");
            setMode(mode === "login" ? "register" : "login");
          }}
        >
          {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
        </button>
      </form>
    </main>
  );
}
