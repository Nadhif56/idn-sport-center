import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";
import NewsManager from "@/components/NewsManager";

export default async function NewsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return (
    <DashboardShell userName={session.name} title="Berita & Prestasi" subtitle="Dashboard Admin">
      <NewsManager />
    </DashboardShell>
  );
}
