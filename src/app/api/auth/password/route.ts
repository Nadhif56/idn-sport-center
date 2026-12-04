import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { appsScriptRequest } from "@/lib/appsScript";
import { getSession } from "@/lib/session";

type StoredUser = {
  id: string;
  password_hash: string;
};

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    const body = await request.json();
    const currentPassword = String(body.currentPassword ?? "");
    const newPassword = String(body.newPassword ?? "");
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
    }

    const result = await appsScriptRequest<StoredUser[]>("Users", "read");
    const user = result.data?.find((item) => String(item.id) === session.id);
    if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
      return NextResponse.json({ error: "Password saat ini tidak cocok." }, { status: 400 });
    }

    await appsScriptRequest("Users", "update", {
      id: session.id,
      row: {
        password_hash: bcrypt.hashSync(newPassword, 12),
        updated_at: new Date().toISOString(),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengganti password.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
