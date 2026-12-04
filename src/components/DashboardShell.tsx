"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState } from "react";

type Props = {
  userName: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

const navItems = [
  { href: "/dashboard", label: "Ringkasan" },
  { href: "/dashboard/registrations", label: "Pendaftaran" },
  { href: "/dashboard/users", label: "Manajemen User" },
  { href: "/dashboard/roles", label: "Manajemen Role" },
  { href: "/dashboard/news", label: "Berita" },
];

export default function DashboardShell({ userName, title, subtitle, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }

  return (
    <main className="dashboard">
      <aside>
        <div>
          <a className="brand" href="/">
            <span className="brand-mark">IDN</span>
            <span>Sport Center</span>
          </a>
        </div>
        <nav aria-label="Menu dashboard">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={pathname === item.href ? "active" : ""}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="aside-footer">
          <a className="aside-link" href="/">Lihat Website</a>
          <button
            type="button"
            className="button button-secondary aside-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p>{subtitle || `Dashboard Admin • ${userName}`}</p>
            <h1>{title}</h1>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}
