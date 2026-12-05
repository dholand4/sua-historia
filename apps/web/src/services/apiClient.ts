const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:3000')
).replace(/\/$/, '');

const AUTH_TOKEN_KEY = 'storyforge:auth:token';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getAuthToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // ignora erro de storage
  }
}

export function clearAuthToken(): void {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // ignora erro de storage
  }
}

export class ApiHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiHttpError';
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      message?: string | string[];
      formErrors?: string[];
      fieldErrors?: Record<string, string[] | undefined>;
    };
    if (typeof body.message === 'string' && body.message.trim()) {
      return body.message;
    }
    if (Array.isArray(body.message) && body.message.length > 0) {
      return body.message.join(' · ');
    }
    if (Array.isArray(body.formErrors) && body.formErrors.length > 0) {
      return body.formErrors.join(' · ');
    }
    if (body.fieldErrors) {
      const firstFieldErr = Object.values(body.fieldErrors)
        .flat()
        .find((msg): msg is string => typeof msg === 'string' && Boolean(msg.trim()));
      if (firstFieldErr) return firstFieldErr;
    }
  } catch {
    // corpo não é JSON
  }
  return `API ${response.status}: ${response.statusText || 'Erro na requisição'}`;
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') {
      clearAuthToken();
      unauthorizedHandler?.();
    }
    const message = await extractErrorMessage(response);
    throw new ApiHttpError(response.status, message);
  }

  return (await response.json()) as T;
}

export interface ISseHandlers<TDone, TProgress> {
  onProgress?: (event: TProgress) => void;
  onDone: (payload: TDone) => void;
}

export async function apiStreamPost<TDone, TProgress>(
  path: string,
  body: unknown,
  handlers: ISseHandlers<TDone, TProgress>,
): Promise<TDone> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthToken();
      unauthorizedHandler?.();
    }
    const message = await extractErrorMessage(response);
    throw new ApiHttpError(response.status, message);
  }

  if (!response.body) {
    throw new Error('Streaming não suportado pelo navegador.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let donePayload: TDone | null = null;
  let streamError: string | null = null;

  const processBlock = (block: string) => {
    const lines = block.split(/\r?\n/);
    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const rawJson = dataLines.join('\n');
    const parsed = JSON.parse(rawJson) as unknown;

    if (eventName === 'progress') {
      handlers.onProgress?.(parsed as TProgress);
    } else if (eventName === 'done') {
      donePayload = parsed as TDone;
      handlers.onDone(donePayload);
    } else if (eventName === 'error') {
      const errObj = parsed as { message?: string };
      streamError = errObj.message || 'Erro durante o processamento da narrativa.';
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf('\n\n');
    while (sepIndex !== -1) {
      const block = buffer.slice(0, sepIndex).trim();
      buffer = buffer.slice(sepIndex + 2);
      if (block) processBlock(block);
      sepIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    processBlock(buffer.trim());
  }

  if (streamError) {
    throw new ApiHttpError(500, streamError);
  }

  if (donePayload === null) {
    throw new Error('Conexão encerrada antes de finalizar a resposta.');
  }

  return donePayload;
}
