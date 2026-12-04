import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/dashboard")) return NextResponse.next();
  const token = request.cookies.get("idn_session")?.value;
  if (!token) return NextResponse.redirect(new URL("/login", request.url));
  try {
    const secret = process.env.SESSION_SECRET;
    if (!secret) return NextResponse.redirect(new URL("/login", request.url));
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    if ((payload.user as { role?: string })?.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
