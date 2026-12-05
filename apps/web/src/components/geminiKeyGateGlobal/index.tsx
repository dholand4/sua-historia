import { useState, type FormEvent } from 'react';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { IconGlobal } from '@/components/iconGlobal';
import { useAuth } from '@/hooks/useAuth';
import { profileService } from '@/services/profileService';
import {
  GateActions,
  GateCard,
  GateError,
  GateExternalLink,
  GateField,
  GateForm,
  GateHeader,
  GateHeaderText,
  GateIconBox,
  GateInfoBox,
  GateInput,
  GateLabel,
  GateViewport,
} from './style';

export function GeminiKeyGateGlobal() {
  const { user, markHasGeminiKey, signOut } = useAuth();
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = apiKey.trim();
    if (!clean) {
      setError('Cole sua chave da API Gemini para continuar.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const currentProfile = await profileService.getProfile();
      const updated = await profileService.updateProfile({
        ...currentProfile,
        geminiApiKey: clean,
      });
      if (!updated.hasGeminiApiKey) {
        throw new Error('Não foi possível confirmar o salvamento da chave.');
      }
      setApiKey('');
      markHasGeminiKey(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar sua chave da API Gemini.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GateViewport>
      <GateCard>
        <GateHeader>
          <GateIconBox>
            <IconGlobal name="key" size={20} />
          </GateIconBox>
          <GateHeaderText>
            <h1>Configure sua chave Gemini</h1>
            <p>
              Olá, {user?.displayName || 'Jogador'} · etapa obrigatória para ativar a IA
            </p>
          </GateHeaderText>
        </GateHeader>

        <GateForm onSubmit={(e) => void handleSubmit(e)}>
          <GateInfoBox>
            <span>
              O Storyforge não utiliza chave pública compartilhada. Cada conta usa sua própria
              chave pessoal da API Gemini, armazenada de forma isolada e privada no banco.
            </span>
            <GateExternalLink
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
            >
              Criar ou copiar chave no Google AI Studio ↗
            </GateExternalLink>
          </GateInfoBox>

          <GateField>
            <GateLabel htmlFor="onboardingGeminiKey">Chave da API Gemini</GateLabel>
            <GateInput
              id="onboardingGeminiKey"
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Cole sua chave (ex.: AIzaSy...)"
              required
            />
          </GateField>

          {error ? <GateError role="alert">{error}</GateError> : null}

          <GateActions>
            <ButtonGlobal
              type="submit"
              label={saving ? 'Salvando chave...' : 'Salvar chave e entrar'}
              variant="primary"
              fullWidth
              disabled={saving || !apiKey.trim()}
            />
            <ButtonGlobal
              type="button"
              label="Sair / Trocar conta"
              fullWidth
              disabled={saving}
              onClick={signOut}
            />
          </GateActions>
        </GateForm>
      </GateCard>
    </GateViewport>
  );
}
