import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { appsScriptRequest } from "@/lib/appsScript";
import { createSession } from "@/lib/session";

type ExistingUser = { email: string };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (name.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ error: "Password minimal 6 karakter." }, { status: 400 });

    const result = await appsScriptRequest<ExistingUser[]>("Users", "read");
    if (result.data?.some((item: { email: string }) => String(item.email).toLowerCase() === email)) {
      return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await appsScriptRequest("Users", "append", {
      row: {
        id,
        name,
        email,
        password_hash: bcrypt.hashSync(password, 12),
        role_id: "role-user",
        status: "active",
        created_at: now,
        updated_at: now,
      },
    });
    await createSession({ id, name, email, role: "user" });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mendaftar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
