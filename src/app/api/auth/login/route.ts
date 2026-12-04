import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { appsScriptRequest } from "@/lib/appsScript";
import { createSession } from "@/lib/session";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role_id: string;
  status: string;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const result = await appsScriptRequest<StoredUser[]>("Users", "read");
    const user = result.data?.find((item: { email: string }) => String(item.email).toLowerCase() === email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }
    if (user.status !== "active") {
      return NextResponse.json({ error: "Akun tidak aktif." }, { status: 403 });
    }
    await createSession({
      id: String(user.id),
      name: String(user.name),
      email,
      role: String(user.role_id) === "role-admin" ? "admin" : "user",
    });
    return NextResponse.json({ ok: true, role: String(user.role_id) === "role-admin" ? "admin" : "user" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal masuk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
