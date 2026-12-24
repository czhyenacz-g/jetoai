import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { McpPage, type McpUi } from "@/components/mcp/McpPage";
import { mcpConfig } from "@/lib/mcp/config";
import { isPublic } from "@/lib/mcp/core";
import { mcpStrings } from "@/lib/mcp/strings";
import { mcpTools } from "@/lib/mcp/tools";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";

const t = mcpStrings[mcpConfig.lang];
const title = t.title(mcpConfig.name);
const description = t.metaDescription(mcpConfig.name);

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/mcp" },
  openGraph: { type: "website", title, description, url: "/mcp" },
};

const ui: McpUi = {
  wrap: "max-w-3xl leading-relaxed",
  h1: "font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl",
  lead: "mt-3 text-lg text-muted",
  h2: "mt-12 font-display text-2xl font-extrabold tracking-tight text-ink",
  h3: "font-display text-lg font-bold text-ink",
  text: "text-ink",
  muted: "text-muted",
  card: "rounded-3xl border border-white/10 bg-surface/60 p-5",
  code: "rounded-xl border border-white/10 bg-black/30 p-3 font-mono text-ink",
  button: "inline-flex min-h-11 items-center justify-center rounded-full border border-accent/50 px-5 text-sm font-semibold text-ink hover:bg-accent/15 disabled:opacity-60",
  link: "text-ink underline decoration-accent/60 underline-offset-4 hover:decoration-accent",
  input: "min-h-11 rounded-xl border border-white/20 bg-black/30 px-3 text-ink",
};

export default function Page() {
  if (!isPublic(mcpConfig, mcpTools)) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Pro AI (MCP)" }]} />
      <McpPage config={mcpConfig} tools={mcpTools} ui={ui} />
    </div>
  );
}
