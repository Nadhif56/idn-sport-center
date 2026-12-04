import { NextResponse } from "next/server";
import { appsScriptRequest } from "@/lib/appsScript";
import { requireAdmin } from "@/lib/session";

type StoredRole = {
  id: string;
  name: string;
  description: string;
  permissions: string;
  is_system: boolean | string;
  created_at: string;
};

function isSystemRole(role: StoredRole) {
  return role.is_system === true || String(role.is_system).toLowerCase() === "true";
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    const result = await appsScriptRequest<StoredRole[]>("Roles", "read");
    const roles = (result.data ?? []).map((role) => ({
      id: String(role.id),
      name: String(role.name),
      description: String(role.description ?? ""),
      permissions: String(role.permissions ?? ""),
      is_system: isSystemRole(role),
      created_at: String(role.created_at ?? ""),
    }));
    return NextResponse.json({ roles });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memuat daftar role.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const name = String(body.name ?? "").trim().toLowerCase();
    const description = String(body.description ?? "").trim();
    const permissions = String(body.permissions ?? "").trim();
    if (name.length < 2) return NextResponse.json({ error: "Nama role minimal 2 karakter." }, { status: 400 });

    const existing = await appsScriptRequest<StoredRole[]>("Roles", "read");
    if (existing.data?.some((role) => String(role.name).toLowerCase() === name)) {
      return NextResponse.json({ error: "Nama role sudah ada." }, { status: 409 });
    }

    const row = {
      id: `role-${crypto.randomUUID().slice(0, 8)}`,
      name,
      description,
      permissions: permissions || "news.read",
      is_system: "false",
      created_at: new Date().toISOString(),
    };
    await appsScriptRequest("Roles", "append", { row });
    return NextResponse.json({ ok: true, role: { ...row, is_system: false } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menambah role.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID role wajib diisi." }, { status: 400 });

    const existing = await appsScriptRequest<StoredRole[]>("Roles", "read");
    const target = existing.data?.find((role) => String(role.id) === id);
    if (!target) return NextResponse.json({ error: "Role tidak ditemukan." }, { status: 404 });
    if (isSystemRole(target)) {
      return NextResponse.json({ error: "Role bawaan sistem tidak dapat diubah." }, { status: 400 });
    }

    const row: Record<string, string> = {};
    if (body.name !== undefined) row.name = String(body.name).trim().toLowerCase();
    if (body.description !== undefined) row.description = String(body.description).trim();
    if (body.permissions !== undefined) row.permissions = String(body.permissions).trim();

    await appsScriptRequest("Roles", "update", { id, row });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengubah role.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID role wajib diisi." }, { status: 400 });

    const existing = await appsScriptRequest<StoredRole[]>("Roles", "read");
    const target = existing.data?.find((role) => String(role.id) === id);
    if (!target) return NextResponse.json({ error: "Role tidak ditemukan." }, { status: 404 });
    if (isSystemRole(target)) {
      return NextResponse.json({ error: "Role bawaan sistem tidak dapat dihapus." }, { status: 400 });
    }

    await appsScriptRequest("Roles", "delete", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus role.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
