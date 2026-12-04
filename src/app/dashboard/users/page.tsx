import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";
import UsersManager from "@/components/UsersManager";

export default async function UsersPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return (
    <DashboardShell userName={session.name} title="Manajemen User" subtitle="Dashboard Admin">
      <UsersManager currentUserId={session.id} />
    </DashboardShell>
  );
}
