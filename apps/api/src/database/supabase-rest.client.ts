export interface ISupabaseRestConfig {
  url: string;
  serviceRoleKey: string;
}

export class SupabaseRestClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: ISupabaseRestConfig) {
    this.baseUrl = `${config.url.replace(/\/$/, '')}/rest/v1`;
    this.apiKey = config.serviceRoleKey.trim();
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    return {
      apikey: this.apiKey,
      Authorization: `Bearer ${this.apiKey}`,
      Accept: 'application/json',
      ...extra,
    };
  }

  private async request<T>(
    path: string,
    init: RequestInit & { headers?: Record<string, string> },
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}/${path}`, {
      ...init,
      headers: this.buildHeaders(init.headers),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(
        `Supabase REST ${response.status} em ${path}: ${errorText || response.statusText}`,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text.trim()) {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  }

  select<T>(table: string, queryString: string): Promise<T[]> {
    const query = queryString ? `?${queryString}` : '';
    return this.request<T[]>(`${table}${query}`, { method: 'GET' });
  }

  async upsert(
    table: string,
    payload: Record<string, unknown> | Array<Record<string, unknown>>,
    onConflict: string,
  ): Promise<void> {
    await this.request<void>(`${table}?on_conflict=${encodeURIComponent(onConflict)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(payload),
    });
  }

  async insert(
    table: string,
    payload: Record<string, unknown> | Array<Record<string, unknown>>,
    options?: { ignoreDuplicates?: boolean; onConflict?: string },
  ): Promise<void> {
    const query = options?.onConflict
      ? `?on_conflict=${encodeURIComponent(options.onConflict)}`
      : '';
    const prefer = options?.ignoreDuplicates
      ? 'resolution=ignore-duplicates,return=minimal'
      : 'return=minimal';

    await this.request<void>(`${table}${query}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: prefer,
      },
      body: JSON.stringify(payload),
    });
  }

  async remove(table: string, filterQuery: string): Promise<void> {
    await this.request<void>(`${table}?${filterQuery}`, {
      method: 'DELETE',
      headers: {
        Prefer: 'return=minimal',
      },
    });
  }
}

export function eqParam(value: string | number): string {
  return `eq.${encodeURIComponent(String(value))}`;
}
