import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { saveFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar belum dipilih." }, { status: 400 });
    }

    const path = await saveFile(file);
    return NextResponse.json({ ok: true, path });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
