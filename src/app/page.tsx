import { newsItems } from "@/config/site";
import { appsScriptRequest } from "@/lib/appsScript";
import { getSession } from "@/lib/session";
import LandingPageClient, { PublicNewsItem } from "@/components/LandingPageClient";
import type { NewsRecord } from "@/app/api/news/route";

export const dynamic = "force-dynamic";

async function getPublishedNews(): Promise<PublicNewsItem[]> {
  try {
    const result = await appsScriptRequest<NewsRecord[]>("News", "read");
    const published = (result.data ?? [])
      .filter((item) => String(item.status) === "published")
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 6)
      .map((item) => ({
        id: String(item.id),
        category: "Berita",
        title: String(item.title),
        excerpt: String(item.excerpt || ""),
        content: String(item.content || ""),
        date: item.created_at
          ? new Date(item.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "",
        thumbnail_path: item.thumbnail_path ? String(item.thumbnail_path) : undefined,
      }));
    if (published.length > 0) return published;
  } catch {
    // Fallback to static news items when Apps Script is not yet configured.
  }

  return newsItems.map((item, index) => ({
    id: `fallback-${index}`,
    category: item.category,
    title: item.title,
    excerpt: item.excerpt,
    content: item.excerpt,
    date: item.date,
    thumbnail_path: item.thumbnail_path,
    thumbnail_position: item.thumbnail_position,
  }));
}

export default async function Home() {
  const [session, news] = await Promise.all([getSession(), getPublishedNews()]);
  return <LandingPageClient session={session} news={news} />;
}
