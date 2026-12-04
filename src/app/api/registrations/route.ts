import { NextResponse } from "next/server";
import { appsScriptRequest } from "@/lib/appsScript";
import { requireAdmin } from "@/lib/session";

export type RegistrationRecord = {
  id: string;
  name: string;
  phone: string;
  sport: string;
  message: string;
  status: string;
  created_at: string;
};

type SpreadsheetRegistration = Record<string, unknown>;

function normalizeRegistration(item: SpreadsheetRegistration): RegistrationRecord {
  return {
    id: String(item.id ?? ""),
    name: String(item.name ?? ""),
    phone: String(item.phone ?? ""),
    sport: String(item.sport ?? ""),
    message: String(item.message ?? ""),
    status: String(item.status || "baru"),
    created_at: String(item.created_at ?? ""),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");

    if (scope === "public") {
      const result = await appsScriptRequest<SpreadsheetRegistration[]>("Registrations", "read");
      const items = (result.data ?? [])
        .map(normalizeRegistration)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map(({ id, name, sport, status, created_at }) => ({
          id,
          name,
          sport,
          status,
          created_at,
        }));
      return NextResponse.json({ registrations: items });
    }

    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    const result = await appsScriptRequest<SpreadsheetRegistration[]>("Registrations", "read");
    const items = (result.data ?? [])
      .map(normalizeRegistration)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return NextResponse.json({ registrations: items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memuat data pendaftaran.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const sport = String(body.sport ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama lengkap minimal 2 karakter." }, { status: 400 });
    }
    if (!/^[0-9+\-\s]{8,20}$/.test(phone)) {
      return NextResponse.json({ error: "Nomor ponsel tidak valid." }, { status: 400 });
    }
    if (!sport) {
      return NextResponse.json({ error: "Pilih cabang olahraga terlebih dahulu." }, { status: 400 });
    }

    const row: RegistrationRecord = {
      id: crypto.randomUUID(),
      name,
      phone,
      sport,
      message: message.slice(0, 1000),
      status: "baru",
      created_at: new Date().toISOString(),
    };

    await appsScriptRequest("Registrations", "append", { row });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengirim pendaftaran.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    const status = String(body.status ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    if (!["baru", "dihubungi", "selesai"].includes(status)) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }

    await appsScriptRequest("Registrations", "update", { id, row: { status } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

    await appsScriptRequest("Registrations", "delete", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus data pendaftaran.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
