import { z } from "zod";
import { AI_TOOLS, CATEGORIES } from "../../app/config/site";
import { APP_STANDARD_RULES, APP_STANDARD_VERSION, EXPORT_PROMPT } from "../../app/lib/app-standard";
import { getCatalogApps } from "../../app/lib/catalog-live";
import { GUIDES, type GuideBlock } from "../../app/lib/guides";
import { mcpConfig } from "./config";
import { defineTool, fold, type McpTool } from "./core";

const site = mcpConfig.url;
const categories = CATEGORIES.map((c) => c.slug) as [string, ...string[]];
const toolName = (slug: string) => AI_TOOLS.find((t) => t.slug === slug)?.name ?? slug;
const blockText = (b: GuideBlock) => ("items" in b ? b.items.map((i, n) => `${b.type === "steps" ? `${n + 1}.` : "-"} ${i}`).join("\n") : b.type === "h" ? `## ${b.text}` : b.text);

export const mcpTools: McpTool[] = [
  defineTool({
    name: "search_ai_apps",
    title: "Vyhledání aplikace nebo hry",
    description: "Searches the catalogue of apps and games built with AI by words and category. Returns name, short description, AI tools used and URL. Returns at most 15.",
    about: "Prohledá katalog aplikací a her. Vrátí název, krátký popis, použité AI nástroje a odkaz. Nejvýš 15 výsledků.",
    input: z.object({
      query: z.string().trim().max(80).optional().describe("Slova z názvu nebo popisu, česky"),
      category: z.enum(categories).optional().describe("Kategorie katalogu"),
    }),
    example: { category: "hry" },
    run: async ({ query, category }) => {
      const words = fold(query ?? "").split(/\s+/).filter(Boolean);
      const found = (await getCatalogApps()).filter((a) => !a.noindex && (!category || a.category === category) && words.every((w) => fold(`${a.name} ${a.tagline} ${a.tags.join(" ")}`).includes(w)));
      return {
        total: found.length,
        apps: found.slice(0, 15).map((a) => ({ name: a.name, type: a.kind, category: a.category, about: a.tagline, ai_tools: a.aiTools.map(toolName), author: a.author.name, published_at: a.publishedAt.slice(0, 10), url: `${site}/aplikace/${a.slug}` })),
      };
    },
  }),
  defineTool({
    name: "search_ai_guides",
    title: "Vyhledání návodu",
    description: "Searches Czech guides about building and publishing apps with AI. Pass slug to get the full text of one guide.",
    about: "Najde český návod o tvorbě a publikování aplikací s AI. Se slugem vrátí celý text jednoho návodu.",
    input: z.object({
      query: z.string().trim().max(80).optional().describe("Slova z názvu nebo popisu, česky"),
      slug: z.string().trim().max(100).optional().describe("Označení návodu z předchozího hledání"),
    }),
    example: { query: "chatgpt" },
    run: ({ query, slug }) => {
      if (slug) {
        const g = GUIDES.find((x) => x.slug === slug);
        if (!g) return { found: false, hint: "Search without slug first." };
        return { found: true, title: g.title, updated_at: g.updatedAt, text: [g.intro, ...g.blocks.map(blockText)].join("\n\n").slice(0, 12_000), url: `${site}/navody/${g.slug}` };
      }
      const words = fold(query ?? "").split(/\s+/).filter(Boolean);
      const found = GUIDES.filter((g) => words.every((w) => fold(`${g.title} ${g.description}`).includes(w)));
      return { total: found.length, guides: found.slice(0, 15).map((g) => ({ slug: g.slug, title: g.title, about: g.description, reading_minutes: g.readingMinutes, url: `${site}/navody/${g.slug}` })) };
    },
  }),
  defineTool({
    name: "get_publishing_rules",
    title: "Pravidla publikování",
    description: "Returns the technical rules an HTML app or game must meet to be published on JeToAI.cz, and the prompt that asks an assistant to export the app in the right format.",
    about: "Vrátí technická pravidla pro publikované aplikace a text zadání, podle kterého asistent připraví správný soubor.",
    input: z.object({}),
    example: {},
    run: () => ({ version: APP_STANDARD_VERSION, rules: APP_STANDARD_RULES.map((r) => ({ title: r.title, items: [...r.items] })), export_prompt: EXPORT_PROMPT, submit_url: `${site}/pridat`, url: `${site}/app-standard` }),
  }),
];
