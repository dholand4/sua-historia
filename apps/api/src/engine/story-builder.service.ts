import { Inject, Injectable } from '@nestjs/common';
import type { IStoryBlueprint } from '@storyforge/shared';
import { buildFallbackBlueprint } from '../../../../packages/shared/src/fallbackBlueprint.js';
import { GeminiService } from '../ai/gemini.service.js';
import { StoryBlueprintSchema } from '../common/zod-schemas.js';

@Injectable()
export class StoryBuilderService {
  constructor(@Inject(GeminiService) private readonly gemini: GeminiService) {}

  async buildBlueprint(premisePrompt: string, apiKey?: string): Promise<IStoryBlueprint> {
    const systemInstruction = `Você é o Story Builder do Storyforge.
Converta a descrição livre do autor em um StoryBlueprint JSON estruturado em português (pt-BR).
Regras:
- Use sempre palavras simples, claras e fáceis de entender no português do dia a dia (evite termos difíceis, raros, rebuscados ou antigos).
- Extraia gênero, tom, gancho inicial, crise global e trama política.
- Gere pelo menos 3 regras do universo, 2 personagens com motivação própria, 2 locais (podendo estar em regiões/estados distintos), 3 atos (I, II, III) e 1 evento global com inevitability ('inevitable' | 'preventable' | 'optional').
- Retorne APENAS JSON válido seguindo exatamente o formato esperado.`;

    const aiBlueprint = await this.gemini.generateStructuredJson(
      systemInstruction,
      `Premissa do autor:\n${premisePrompt}`,
      StoryBlueprintSchema,
      { apiKey },
    );

    if (aiBlueprint) {
      return aiBlueprint;
    }

    return buildFallbackBlueprint(premisePrompt);
  }
}
