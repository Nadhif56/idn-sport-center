import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";
import ChangePasswordCard from "@/components/ChangePasswordCard";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return (
    <DashboardShell userName={session.name} title={`Halo, ${session.name}`} subtitle="Dashboard Admin">
      <div className="dashboard-grid">
        <a className="dashboard-card" href="/dashboard/registrations">
          <strong>Pendaftaran Masuk</strong>
          <span>Lihat formulir pendaftaran siswa dan hubungi via WhatsApp.</span>
        </a>
        <a className="dashboard-card" href="/dashboard/users">
          <strong>Manajemen User</strong>
          <span>Lihat, cari, ubah role, aktif/nonaktifkan, dan hapus akun pengguna.</span>
        </a>
        <a className="dashboard-card" href="/dashboard/roles">
          <strong>Manajemen Role</strong>
          <span>Atur role akses dan permission sederhana untuk pengguna.</span>
        </a>
        <a className="dashboard-card" href="/dashboard/news">
          <strong>Berita &amp; Prestasi</strong>
          <span>Tambah, ubah, unggah thumbnail, pratinjau, dan terbitkan berita.</span>
        </a>
      </div>
      <ChangePasswordCard />
    </DashboardShell>
  );
}
