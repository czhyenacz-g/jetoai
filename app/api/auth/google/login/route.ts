import { NextRequest, NextResponse } from "next/server";
import {
  createOAuthAttempt,
  isAuthConfigured,
  safeReturnTo,
  setOAuthCookie,
} from "@/app/lib/auth";
import { clientIp, rateLimit } from "@/app/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const limit = rateLimit(`oauth-login:${clientIp(request)}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.redirect(new URL("/prihlaseni?stav=chyba", request.url));
  }

  if (!isAuthConfigured()) {
    return NextResponse.redirect(new URL("/prihlaseni?stav=nepripraveno", request.url));
  }

  const attempt = createOAuthAttempt(
    safeReturnTo(request.nextUrl.searchParams.get("returnTo"))
  );

  if (!attempt) {
    return NextResponse.redirect(new URL("/prihlaseni?stav=chyba", request.url));
  }

  await setOAuthCookie(attempt.cookie);
  return NextResponse.redirect(attempt.path);
}
