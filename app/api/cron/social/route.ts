import { SITE_URL } from "@/app/config/site";
import { getCatalogApps } from "@/app/lib/catalog-live";
import { shareItems, SOCIAL_SINCE } from "@/app/lib/social-items";
import { handleShareCron } from "@/app/lib/uca-social";

export const dynamic = "force-dynamic";

export const GET = (request: Request) =>
  handleShareCron(request, async () => shareItems(await getCatalogApps(), SITE_URL), {
    brand: "jetoai",
    format: "jetoai_aplikace",
    since: SOCIAL_SINCE,
  });
