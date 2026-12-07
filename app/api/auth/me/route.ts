import { NextResponse } from "next/server";
import { getCurrentUser, isAuthConfigured } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(
    {
      configured: isAuthConfigured(),
      user: user
        ? {
            uuid: user.uuid,
            email: user.email,
            profile: user.profile
              ? {
                  display_name: user.profile.display_name,
                  bio: user.profile.bio,
                  is_public: user.profile.is_public,
                  avatar_url: user.profile.avatar_url,
                }
              : null,
        }
        : null,
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
