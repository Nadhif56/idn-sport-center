import { NextResponse } from "next/server";
import { appsScriptRequest } from "@/lib/appsScript";
import { requireAdmin } from "@/lib/session";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  password_hash?: string;
  role_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function sanitizeUser(user: StoredUser) {
  return {
    id: String(user.id),
    name: String(user.name),
    email: String(user.email),
    role_id: String(user.role_id),
    status: String(user.status),
    created_at: String(user.created_at ?? ""),
    updated_at: String(user.updated_at ?? ""),
  };
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    const result = await appsScriptRequest<StoredUser[]>("Users", "read");
    return NextResponse.json({ users: (result.data ?? []).map(sanitizeUser) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memuat daftar user.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    const role_id = body.role_id !== undefined ? String(body.role_id).trim() : undefined;
    const status = body.status !== undefined ? String(body.status).trim() : undefined;
    if (!id) return NextResponse.json({ error: "ID user wajib diisi." }, { status: 400 });

    const result = await appsScriptRequest<StoredUser[]>("Users", "read");
    const users = result.data ?? [];
    const target = users.find((item) => String(item.id) === id);
    if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });

    const isTargetAdmin = String(target.role_id) === "role-admin";
    const activeAdmins = users.filter(
      (item) => String(item.role_id) === "role-admin" && String(item.status) === "active",
    );

    if (id === admin.id && status === "inactive") {
      return NextResponse.json({ error: "Anda tidak dapat menonaktifkan akun sendiri." }, { status: 400 });
    }
    if (id === admin.id && role_id && role_id !== "role-admin") {
      return NextResponse.json({ error: "Anda tidak dapat menurunkan role akun sendiri." }, { status: 400 });
    }
    if (
      isTargetAdmin &&
      activeAdmins.length <= 1 &&
      ((status && status !== "active") || (role_id && role_id !== "role-admin"))
    ) {
      return NextResponse.json({ error: "Minimal harus ada satu admin yang aktif." }, { status: 400 });
    }

    const row: Record<string, string> = { updated_at: new Date().toISOString() };
    if (role_id) row.role_id = role_id;
    if (status) row.status = status;

    await appsScriptRequest("Users", "update", { id, row });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui user.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID user wajib diisi." }, { status: 400 });
    if (id === admin.id) {
      return NextResponse.json({ error: "Anda tidak dapat menghapus akun sendiri." }, { status: 400 });
    }

    const result = await appsScriptRequest<StoredUser[]>("Users", "read");
    const users = result.data ?? [];
    const target = users.find((item) => String(item.id) === id);
    if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });

    const activeAdmins = users.filter(
      (item) => String(item.role_id) === "role-admin" && String(item.status) === "active",
    );
    if (String(target.role_id) === "role-admin" && activeAdmins.length <= 1) {
      return NextResponse.json({ error: "Admin terakhir tidak dapat dihapus." }, { status: 400 });
    }

    await appsScriptRequest("Users", "delete", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus user.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
