type AppsScriptAction = "read" | "append" | "update" | "delete";
type AppsScriptResponse<T> = {
  ok?: boolean;
  error?: string;
  data?: T;
};

export async function appsScriptRequest<T = unknown>(
  table: string,
  action: AppsScriptAction,
  data: Record<string, unknown> = {},
): Promise<AppsScriptResponse<T>> {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    throw new Error("APPS_SCRIPT_URL atau APPS_SCRIPT_SECRET belum diisi.");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table, action, secret, ...data }),
    cache: "no-store",
  });
  if (
    response.status === 401 ||
    response.status === 403 ||
    response.url.includes("accounts.google.com")
  ) {
    throw new Error(
      "Akses Apps Script ditolak. Deploy Web App dengan Execute as: Me dan Who has access: Anyone, lalu gunakan URL /exec terbaru.",
    );
  }
  if (!response.ok) {
    throw new Error(`Apps Script gagal dengan status ${response.status}.`);
  }

  let result: AppsScriptResponse<T>;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      "Apps Script tidak mengembalikan JSON. Pastikan URL deployment berakhiran /exec dan akses Web App diatur ke Anyone.",
    );
  }
  if (result.ok === false) {
    if (result.error === "APPS_SCRIPT_SECRET_NOT_SET") {
      throw new Error(
        "APPS_SCRIPT_SECRET belum diisi di Project Settings > Script Properties pada Google Apps Script.",
      );
    }
    if (result.error === "Unauthorized") {
      throw new Error(
        "Secret Apps Script tidak cocok. Samakan APPS_SCRIPT_SECRET di .env.local dan Script Properties di Apps Script, lalu deploy ulang.",
      );
    }
    if (result.error === "Unknown table") {
      throw new Error(
        "Tabel belum dibuat di Google Spreadsheet. Jalankan fungsi initTables() di editor Apps Script terlebih dahulu.",
      );
    }
    throw new Error(result.error || "Apps Script gagal memproses permintaan.");
  }
  return result;
}
