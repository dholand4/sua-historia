import { Injectable, Logger } from '@nestjs/common';
import type { z } from 'zod';

const DEFAULT_MODEL_CHAIN = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
];

const COOLDOWN_MS = 120_000;
const REQUEST_TIMEOUT_MS = 35_000;

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly modelCooldownUntil = new Map<string, number>();

  get isConfigured(): boolean {
    return false;
  }

  hasApiKey(overrideApiKey?: string): boolean {
    return Boolean(overrideApiKey?.trim());
  }

  private getModelChain(): string[] {
    const preferred = process.env.GEMINI_MODEL?.trim();
    const base = preferred
      ? [preferred, ...DEFAULT_MODEL_CHAIN.filter((m) => m !== preferred)]
      : DEFAULT_MODEL_CHAIN;

    const now = Date.now();
    const active = base.filter((m) => (this.modelCooldownUntil.get(m) ?? 0) <= now);
    return active.length > 0 ? active : base;
  }

  private markCooldown(model: string): void {
    this.modelCooldownUntil.set(model, Date.now() + COOLDOWN_MS);
  }

  private async requestWithFallback<T>(
    systemInstruction: string,
    userPrompt: string,
    options: {
      responseMimeType?: string;
      maxOutputTokens?: number;
      timeoutMs?: number;
      apiKey?: string;
    },
    transform: (rawText: string, model: string) => T | null,
  ): Promise<T | null> {
    const apiKey = options.apiKey?.trim();
    if (!apiKey) {
      return null;
    }

    const maxOutputTokens = options.maxOutputTokens ?? 8192;
    const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;

    const generationConfig: Record<string, unknown> = {
      temperature: 0.85,
      maxOutputTokens,
    };
    if (options.responseMimeType) {
      generationConfig.responseMimeType = options.responseMimeType;
    }

    for (const model of this.getModelChain()) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: AbortSignal.timeout(timeoutMs),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig,
          }),
        });

        if (!response.ok) {
          const errBody = await response.text().catch(() => '');
          this.logger.warn(
            `Modelo ${model} retornou HTTP ${response.status} (${errBody.slice(0, 120)}). Tentando próximo...`,
          );
          if (
            response.status === 400 ||
            response.status === 404 ||
            response.status === 429 ||
            response.status >= 500
          ) {
            this.markCooldown(model);
          }
          continue;
        }

        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };

        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          this.logger.warn(`Modelo ${model} retornou resposta vazia. Tentando próximo...`);
          continue;
        }

        const result = transform(rawText, model);
        if (result !== null) {
          this.logger.log(`Resposta gerada com sucesso via ${model}.`);
          return result;
        }
      } catch (error) {
        this.logger.warn(`Erro/timeout no modelo ${model} (${String(error)}). Tentando próximo...`);
        this.markCooldown(model);
      }
    }

    this.logger.warn('Todos os modelos Gemini falharam ou atingiram cota; usando fallback local.');
    return null;
  }

  async generateStructuredJson<T>(
    systemInstruction: string,
    userPrompt: string,
    schema: z.ZodType<T>,
    options?: { maxOutputTokens?: number; timeoutMs?: number; apiKey?: string },
  ): Promise<T | null> {
    return this.requestWithFallback(
      systemInstruction,
      userPrompt,
      {
        responseMimeType: 'application/json',
        maxOutputTokens: options?.maxOutputTokens ?? 8192,
        timeoutMs: options?.timeoutMs ?? REQUEST_TIMEOUT_MS,
        apiKey: options?.apiKey,
      },
      (rawText, model) => {
        const cleaned = rawText
          .trim()
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '');

        const parsed = JSON.parse(cleaned) as unknown;
        const validated = schema.safeParse(parsed);
        if (!validated.success) {
          this.logger.warn(
            `Modelo ${model} falhou na validação Zod: ${validated.error.message}. Tentando próximo...`,
          );
          return null;
        }
        return validated.data;
      },
    );
  }

  async generateText(
    systemInstruction: string,
    userPrompt: string,
    options?: { maxOutputTokens?: number; timeoutMs?: number; apiKey?: string },
  ): Promise<string | null> {
    return this.requestWithFallback(
      systemInstruction,
      userPrompt,
      {
        maxOutputTokens: options?.maxOutputTokens ?? 4096,
        timeoutMs: options?.timeoutMs ?? REQUEST_TIMEOUT_MS,
        apiKey: options?.apiKey,
      },
      (rawText) => {
        const cleaned = rawText.trim();
        return cleaned.length > 0 ? cleaned : null;
      },
    );
  }
}
