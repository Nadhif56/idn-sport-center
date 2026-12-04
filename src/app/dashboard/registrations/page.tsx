import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";
import RegistrationsManager from "@/components/RegistrationsManager";

export default async function RegistrationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return (
    <DashboardShell userName={session.name} title="Pendaftaran Masuk" subtitle="Dashboard Admin">
      <RegistrationsManager />
    </DashboardShell>
  );
}
