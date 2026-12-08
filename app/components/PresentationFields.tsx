"use client";

import Link from "next/link";
import type { YouTubeVideo } from "@/app/lib/youtube";

export type PresentationMode = "upload" | "youtube";

type Props = {
  mode: PresentationMode;
  onModeChange: (mode: PresentationMode) => void;
  cover: File | null;
  onCoverChange: (file: File | null) => void;
  coverPreview: string;
  currentCoverUrl?: string | null;
  screenshots: File[];
  onScreenshotsChange: (files: File[]) => void;
  screenshotPreviews: string[];
  gif: File | null;
  onGifChange: (file: File | null) => void;
  videoUrl: string;
  onVideoUrlChange: (value: string) => void;
  youtube: YouTubeVideo | null;
  errors?: Record<string, string>;
  fileInputNames?: boolean;
};

export function PresentationFields({
  mode,
  onModeChange,
  cover,
  onCoverChange,
  coverPreview,
  currentCoverUrl,
  screenshots,
  onScreenshotsChange,
  screenshotPreviews,
  gif,
  onGifChange,
  videoUrl,
  onVideoUrlChange,
  youtube,
  errors = {},
  fileInputNames = false,
}: Props) {
  const uploadPreview = coverPreview || currentCoverUrl || "";
  const preview = mode === "youtube" ? youtube?.thumbnailUrl ?? "" : uploadPreview;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Jak bude tvůj výtvor vypadat v katalogu?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Tento obrázek návštěvníci uvidí jako první. Můžeš použít screenshot
          své aplikace nebo vlastní grafiku. Doporučujeme poměr stran 16:9.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`cursor-pointer rounded-2xl border p-4 transition ${mode === "upload" ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
          <input
            type="radio"
            name="coverMode"
            value="upload"
            checked={mode === "upload"}
            onChange={() => onModeChange("upload")}
            className="sr-only"
          />
          <span className="text-xl" aria-hidden="true">🖼️</span>
          <span className="mt-1.5 block text-sm font-semibold text-ink">Vlastní obrázek</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted">
            Nahraj screenshot nebo vlastní grafiku. JPG, PNG nebo WebP, max. 2 MB.
          </span>
        </label>

        <label className={`rounded-2xl border p-4 transition ${mode === "youtube" ? "border-accent/60 bg-accent/10" : youtube ? "cursor-pointer border-white/10 bg-bg/60 hover:border-white/25" : "cursor-not-allowed border-white/10 bg-bg/40 opacity-60"}`}>
          <input
            type="radio"
            name="coverMode"
            value="youtube"
            checked={mode === "youtube"}
            disabled={!youtube}
            onChange={() => onModeChange("youtube")}
            className="sr-only"
          />
          <span className="text-xl" aria-hidden="true">▶️</span>
          <span className="mt-1.5 block text-sm font-semibold text-ink">Náhled z YouTube</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted">
            {youtube
              ? "Použij úvodní náhled svého videa jako obrázek v katalogu."
              : "Nejdřív vlož platný odkaz na YouTube video."}
          </span>
        </label>
      </div>

      {mode === "upload" ? (
        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr] sm:items-center">
            <div>
              <label htmlFor="presentation-cover" className="mb-1.5 block text-sm font-semibold">
                Hlavní obrázek {currentCoverUrl ? "(nový)" : "*"}
              </label>
              <input
                id="presentation-cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                name={fileInputNames ? "cover" : undefined}
                onChange={(event) => onCoverChange(event.target.files?.[0] ?? null)}
                className="sr-only"
              />
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
                <label htmlFor="presentation-cover" className="cursor-pointer rounded-lg bg-accent/20 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-accent/30">
                  {currentCoverUrl ? "Změnit obrázek" : "Vybrat obrázek"}
                </label>
                <span className="min-w-0 truncate text-xs text-muted">
                  {cover?.name ?? (currentCoverUrl ? "Ponechat současný obrázek" : "Nevybráno")}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                16:9, ideálně 1600 × 900 px. Povinný při odeslání ke kontrole;
                zobrazí se až po schválení.
              </p>
              {currentCoverUrl && (
                <p className="mt-1 text-xs text-lime-200">Současný obrázek zůstane, dokud nevybereš nový.</p>
              )}
              {errors.cover && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.cover}</p>}
            </div>

            <div className="img-frame relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-bg">
              {uploadPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={uploadPreview} alt="Náhled hlavního obrázku" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center px-4 text-center text-xs text-muted">
                  Tady se ukáže hlavní obrázek
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr] sm:items-center">
            <div>
              <div className="text-sm font-semibold text-ink">Náhled videa jako obrázek</div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Použijeme úvodní náhled z videa, které jsi vložil. Ujisti se,
                že máš práva k jeho použití. Pokud ne, nahraj vlastní obrázek.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                YouTube náhled má obvykle 1280 × 720 px. Pro katalog je vhodný
                jako orientační náhled; vlastní screenshot působí profesionálněji.
              </p>
            </div>
            <div className="img-frame relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-bg">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Náhled z YouTube videa" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center px-4 text-center text-xs text-muted">
                  Vlož nejdřív odkaz na YouTube video
                </div>
              )}
            </div>
          </div>
          {errors.cover && <p className="mt-2 text-xs font-semibold text-rose-300">{errors.cover}</p>}
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
        <label htmlFor="presentation-video" className="block text-sm font-semibold text-ink">
          Ukaž svůj výtvor v akci
        </label>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Krátké video pomůže návštěvníkům pochopit, co tvoje aplikace nebo hra
          umí, ještě než ji spustí.
        </p>
        <input
          id="presentation-video"
          type="url"
          name={fileInputNames ? "videoUrl" : undefined}
          value={videoUrl}
          onChange={(event) => onVideoUrlChange(event.target.value)}
          placeholder="https://youtu.be/…"
          className="mt-3 w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none"
        />
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Stačí krátká nahrávka obrazovky. Nemusíš mluvit, ukazovat obličej ani
          video profesionálně stříhat.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <Link href="/navody/nahrat-obrazovku" className="text-accent underline underline-offset-4">
            Jak nahrát obrazovku ve Windows a macOS
          </Link>
          <Link href="/navody/youtube-video" className="text-accent underline underline-offset-4">
            Jak nahrát video na YouTube
          </Link>
        </div>
        {youtube ? (
          <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/10 bg-bg p-3 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={youtube.thumbnailUrl}
              alt="Náhled vloženého YouTube videa"
              className="aspect-video w-full rounded-lg object-cover sm:w-40"
            />
            <div className="min-w-0 text-xs text-muted">
              <div className="font-semibold text-lime-200">Video je připravené.</div>
              <p className="mt-1">V katalogu se zobrazí až po kliknutí, bez načítání YouTube předem.</p>
              <button
                type="button"
                onClick={() => onModeChange("youtube")}
                className="mt-2 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-accent/20"
              >
                Použít tento náhled jako hlavní obrázek
              </button>
            </div>
          </div>
        ) : videoUrl.trim() ? (
          <p className="mt-2 text-xs font-semibold text-rose-300">
            Tento odkaz není platné veřejné YouTube video. Zkontroluj ho.
          </p>
        ) : null}
        {errors.videoUrl && <p className="mt-2 text-xs font-semibold text-rose-300">{errors.videoUrl}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
          <label htmlFor="presentation-screens" className="block text-sm font-semibold text-ink">
            Další screenshoty <span className="font-normal text-muted">(nepovinné)</span>
          </label>
          <input
            id="presentation-screens"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            name={fileInputNames ? "screenshots" : undefined}
            onChange={(event) => onScreenshotsChange(Array.from(event.target.files ?? []).slice(0, 3))}
            className="sr-only"
          />
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
            <label htmlFor="presentation-screens" className="cursor-pointer rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white/15">
              Vybrat soubory
            </label>
            <span className="min-w-0 truncate text-xs text-muted">
              {screenshots.length > 0 ? screenshots.map((file) => file.name).join(", ") : "Nevybráno"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">Max. 3 soubory po 2 MB. Pomohou ukázat funkce.</p>
          {errors.screenshots && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.screenshots}</p>}
          {screenshotPreviews.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {screenshotPreviews.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url} src={url} alt="Náhled screenshotu" className="aspect-video rounded-lg border border-white/10 object-cover" />
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
          <label htmlFor="presentation-gif" className="block text-sm font-semibold text-ink">
            Animovaný GIF <span className="font-normal text-muted">(nepovinný)</span>
          </label>
          <input
            id="presentation-gif"
            type="file"
            accept="image/gif"
            name={fileInputNames ? "gif" : undefined}
            onChange={(event) => onGifChange(event.target.files?.[0] ?? null)}
            className="sr-only"
          />
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
            <label htmlFor="presentation-gif" className="cursor-pointer rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white/15">
              Vybrat GIF
            </label>
            <span className="min-w-0 truncate text-xs text-muted">{gif?.name ?? "Nevybráno"}</span>
          </div>
          <p className="mt-1 text-xs text-muted">Nepovinné, max. 5 MB. Krátká ukázka pohybu.</p>
          {errors.gif && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.gif}</p>}
        </div>
      </div>
    </div>
  );
}
