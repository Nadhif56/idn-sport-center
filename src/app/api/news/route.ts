import { NextResponse } from "next/server";
import { appsScriptRequest } from "@/lib/appsScript";
import { requireAdmin } from "@/lib/session";
import { deleteFile } from "@/lib/storage";

export type NewsRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail_path: string;
  status: string;
  author_id: string;
  created_at: string;
  updated_at: string;
};

function makeSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const result = await appsScriptRequest<NewsRecord[]>("News", "read");
    const items = (result.data ?? []).sort((a, b) =>
      String(b.created_at).localeCompare(String(a.created_at)),
    );

    if (scope === "admin") {
      const admin = await requireAdmin();
      if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      return NextResponse.json({ news: items });
    }

    return NextResponse.json({
      news: items.filter((item) => String(item.status) === "published"),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memuat berita.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const excerpt = String(body.excerpt ?? "").trim();
    const content = String(body.content ?? "").trim();
    const thumbnail_path = String(body.thumbnail_path ?? "").trim();
    const status = String(body.status ?? "draft") === "published" ? "published" : "draft";
    if (title.length < 3) {
      return NextResponse.json({ error: "Judul berita minimal 3 karakter." }, { status: 400 });
    }
    if (!content) {
      return NextResponse.json({ error: "Isi berita tidak boleh kosong." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const row: NewsRecord = {
      id: crypto.randomUUID(),
      title,
      slug: makeSlug(String(body.slug ?? "") || title) || `berita-${Date.now()}`,
      excerpt: excerpt || content.slice(0, 140),
      content,
      thumbnail_path,
      status,
      author_id: admin.id,
      created_at: now,
      updated_at: now,
    };

    await appsScriptRequest("News", "append", { row });
    return NextResponse.json({ ok: true, item: row });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan berita.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID berita wajib diisi." }, { status: 400 });

    const row: Record<string, string> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) row.title = String(body.title).trim();
    if (body.slug !== undefined) row.slug = makeSlug(String(body.slug));
    if (body.excerpt !== undefined) row.excerpt = String(body.excerpt).trim();
    if (body.content !== undefined) row.content = String(body.content).trim();
    if (body.thumbnail_path !== undefined) row.thumbnail_path = String(body.thumbnail_path).trim();
    if (body.status !== undefined) {
      row.status = String(body.status) === "published" ? "published" : "draft";
    }

    await appsScriptRequest("News", "update", { id, row });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui berita.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) return NextResponse.json({ error: "ID berita wajib diisi." }, { status: 400 });

    const existing = await appsScriptRequest<NewsRecord[]>("News", "read");
    const target = existing.data?.find((item) => String(item.id) === id);
    await appsScriptRequest("News", "delete", { id });
    if (target?.thumbnail_path) {
      await deleteFile(String(target.thumbnail_path));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus berita.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
