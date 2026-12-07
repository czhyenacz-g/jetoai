import "server-only";

export type UcaMedia = {
  id: number;
  uuid: string;
  record_id: number | null;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  public_url: string | null;
  public_metadata?: Record<string, unknown> | null;
  created_at?: string;
};

export type UcaRecord<T = Record<string, unknown>> = {
  id: number;
  status: "pending" | "approved" | "rejected";
  data: T;
  media: UcaMedia[];
  created_at: string;
  updated_at: string;
};

type UcaConfig = { baseUrl: string; token: string; project: string };

export class UcaError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "UcaError";
    this.status = status;
  }
}

export function getUcaConfig(): UcaConfig | null {
  const baseUrl = process.env.UCA_BASE_URL?.replace(/\/$/, "");
  const token = process.env.UCA_API_TOKEN;
  const project = process.env.UCA_PROJECT_SLUG;
  if (!baseUrl || !token || !project) return null;
  return { baseUrl, token, project };
}

export function isUcaConfigured(): boolean {
  return getUcaConfig() !== null;
}

async function ucaFetch<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 12_000
): Promise<T> {
  const config = getUcaConfig();
  if (!config) throw new UcaError("Universal Content API není nakonfigurované.", 503);

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: "application/json",
        ...(init.headers ?? {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new UcaError("Universal Content API neodpovídá.", 504);
  }

  if (!response.ok) {
    let message = `Universal Content API vrátilo HTTP ${response.status}.`;
    try {
      const payload = (await response.json()) as { error?: { message?: string } };
      if (payload?.error?.message) message = payload.error.message;
    } catch {
      /* Tělo nemusí být JSON. */
    }
    throw new UcaError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function createRecord(
  collection: string,
  data: Record<string, unknown>
): Promise<UcaRecord> {
  const config = getUcaConfig();
  if (!config) throw new UcaError("Universal Content API není nakonfigurované.", 503);
  const payload = await ucaFetch<{ data: UcaRecord }>(
    `/api/v1/projects/${encodeURIComponent(config.project)}/collections/${encodeURIComponent(collection)}/records`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    }
  );
  return payload.data;
}

export async function uploadMedia(
  recordId: number,
  file: File,
  role: "cover" | "screenshot" | "gif"
): Promise<UcaMedia> {
  const config = getUcaConfig();
  if (!config) throw new UcaError("Universal Content API není nakonfigurované.", 503);

  const form = new FormData();
  form.append("file", file, file.name || `${role}.webp`);
  form.append("record_id", String(recordId));
  form.append("public_metadata[role]", role);

  const payload = await ucaFetch<{ data: UcaMedia }>(
    `/api/v1/projects/${encodeURIComponent(config.project)}/media`,
    { method: "POST", body: form },
    25_000
  );
  return payload.data;
}

export async function listApprovedRecords(
  collection: string,
  maxPages = 4
): Promise<UcaRecord[]> {
  const config = getUcaConfig();
  if (!config) return [];

  const all: UcaRecord[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const payload = await ucaFetch<{
      data: UcaRecord[];
      meta?: { current_page?: number; last_page?: number };
    }>(
      `/api/v1/projects/${encodeURIComponent(config.project)}/collections/${encodeURIComponent(collection)}/records?status=approved&per_page=50&page=${page}`
    );
    all.push(...(payload.data ?? []));
    const lastPage = payload.meta?.last_page ?? page;
    if (page >= lastPage) break;
  }
  return all;
}
