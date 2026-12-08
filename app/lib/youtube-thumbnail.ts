import "server-only";

import { PUBLISHING } from "@/app/config/site";
import { inspectUpload } from "@/app/lib/image-sniff";
import { parseYouTubeUrl } from "@/app/lib/youtube";

export type YouTubeThumbnail = {
  file: File;
  sourceUrl: string;
  width: number;
  height: number;
};

const CANDIDATES = [
  { file: "maxresdefault.jpg", width: 1280, height: 720 },
  { file: "sddefault.jpg", width: 640, height: 480 },
  { file: "hqdefault.jpg", width: 480, height: 360 },
] as const;

/**
 * Bezpečně stáhne veřejný náhled YouTube videa z pevně dané domény.
 * Nikdy nepřijímá URL hostitele od klienta — ID se bere jen z ověřeného
 * YouTube odkazu. Náhled se použije jako uživatelem zvolený hlavní obrázek
 * a před uložením projde stejnou kontrolou jako běžný upload.
 */
export async function fetchYouTubeThumbnail(videoUrl: string): Promise<YouTubeThumbnail | null> {
  const video = parseYouTubeUrl(videoUrl);
  if (!video) return null;

  for (const candidate of CANDIDATES) {
    const sourceUrl = `https://i.ytimg.com/vi/${video.id}/${candidate.file}`;
    try {
      const response = await fetch(sourceUrl, {
        cache: "no-store",
        redirect: "error",
        headers: { Accept: "image/jpeg,image/*;q=0.8" },
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) continue;

      const declared = Number(response.headers.get("content-length") ?? 0);
      if (declared > PUBLISHING.maxCoverBytes) continue;

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength === 0 || buffer.byteLength > PUBLISHING.maxCoverBytes) continue;

      const type = response.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
      const file = new File([buffer], `youtube-${video.id}.jpg`, { type });
      const inspected = await inspectUpload(file);
      if (!inspected.kind || !["jpeg", "png", "webp"].includes(inspected.kind)) continue;

      return { file, sourceUrl, width: candidate.width, height: candidate.height };
    } catch {
      // Zkusíme nižší rozlišení; výpadek YouTube nesmí shodit formulář.
    }
  }

  return null;
}
