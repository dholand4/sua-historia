import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  IPlayerCharacter,
  IUserProfile,
  ResponseTokenTier,
} from '@storyforge/shared';
import { AppShellGlobal } from '@/components/appShellGlobal';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { CardGlobal } from '@/components/cardGlobal';
import { IconGlobal } from '@/components/iconGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import { RESPONSE_TOKEN_OPTIONS } from '@/constants/responseTokens';
import { useAuth } from '@/hooks/useAuth';
import { useGameSession } from '@/hooks/useGameSession';
import { useProfile } from '@/hooks/useProfile';
import { buildPath } from '@/utils/buildPath';
import {
  ApiKeyBox,
  ApiKeyHeader,
  ApiKeyHint,
  CharacterActions,
  CharacterBio,
  CharacterCard,
  CharacterList,
  CharacterMeta,
  CharacterTop,
  CheckboxRow,
  EmptyHint,
  EngineBadge,
  Field,
  Form,
  Input,
  Label,
  ProfileAvatar,
  ProfileGrid,
  ProfileHeroActions,
  ProfileHeroCard,
  ProfileIdentity,
  ProfileIdentityText,
  ProfileSignOutBtn,
  ProfileStack,
  SavedMsg,
  SectionHeading,
  Select,
  TabBar,
  TabButton,
  Textarea,
  ToggleList,
} from './style';

type ProfileTab = 'characters' | 'settings';

export function ProfileScreen() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, loading, saving, updateProfile } = useProfile();
  const { sessions } = useGameSession();

  const [activeTab, setActiveTab] = useState<ProfileTab>('characters');
  const [editedDraft, setDraft] = useState<IUserProfile | null>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [charName, setCharName] = useState('');
  const [charRole, setCharRole] = useState('');
  const [charDetails, setCharDetails] = useState('');
  const [charBio, setCharBio] = useState('');
  const [geminiTokenInput, setGeminiTokenInput] = useState('');

  const draft = editedDraft ?? profile;

  const resetCharacterForm = () => {
    setEditingCharId(null);
    setCharName('');
    setCharRole('');
    setCharDetails('');
    setCharBio('');
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setErrorNotice('');
    try {
      const payload: IUserProfile = geminiTokenInput.trim()
        ? { ...draft, geminiApiKey: geminiTokenInput.trim() }
        : draft;
      const saved = await updateProfile(payload);
      setDraft(saved);
      setGeminiTokenInput('');
      setSavedNotice('Preferências salvas.');
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Erro ao salvar preferências.');
    }
  };

  const handleClearGeminiToken = async () => {
    if (!draft) return;
    setErrorNotice('');
    try {
      const saved = await updateProfile({ ...draft, geminiApiKey: '' });
      setDraft(saved);
      setGeminiTokenInput('');
      setSavedNotice('Token pessoal do Gemini removido.');
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Erro ao remover token.');
    }
  };

  const handleSaveCharacter = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !charName.trim()) return;
    setErrorNotice('');

    try {
      if (editingCharId) {
        const updatedCharacters = (draft.characters ?? []).map((char) =>
          char.id === editingCharId
            ? {
                ...char,
                name: charName.trim(),
                role: charRole.trim() || 'Protagonista',
                details: charDetails.trim(),
                bio: charBio.trim(),
              }
            : char,
        );
        const saved = await updateProfile({
          ...draft,
          characters: updatedCharacters,
        });
        setDraft(saved);
        setSavedNotice(`Personagem "${charName.trim()}" atualizado.`);
        resetCharacterForm();
        return;
      }

      const newChar: IPlayerCharacter = {
        id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: charName.trim(),
        role: charRole.trim() || 'Protagonista',
        details: charDetails.trim(),
        bio: charBio.trim(),
      };

      const nextProfile: IUserProfile = {
        ...draft,
        characters: [newChar, ...(draft.characters ?? [])],
        activeCharacterId: newChar.id,
      };

      const saved = await updateProfile(nextProfile);
      setDraft(saved);
      resetCharacterForm();
      setSavedNotice(`Personagem "${newChar.name}" criado e selecionado.`);
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Erro ao salvar personagem.');
    }
  };

  const handleStartEditCharacter = (char: IPlayerCharacter) => {
    setEditingCharId(char.id);
    setCharName(char.name);
    setCharRole(char.role);
    setCharDetails(char.details);
    setCharBio(char.bio);
    setSavedNotice('');
    setErrorNotice('');
  };

  const handleSelectCharacter = async (characterId: string) => {
    if (!draft) return;
    setErrorNotice('');
    try {
      const saved = await updateProfile({ ...draft, activeCharacterId: characterId });
      setDraft(saved);
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Erro ao selecionar personagem.');
    }
  };

  const handleDeleteCharacter = async (characterId: string) => {
    if (!draft) return;
    setErrorNotice('');
    try {
      const remaining = (draft.characters ?? []).filter((c) => c.id !== characterId);
      const nextActive =
        draft.activeCharacterId === characterId ? remaining[0]?.id : draft.activeCharacterId;
      const saved = await updateProfile({
        ...draft,
        characters: remaining,
        activeCharacterId: nextActive,
      });
      setDraft(saved);
      if (editingCharId === characterId) {
        resetCharacterForm();
      }
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Erro ao remover personagem.');
    }
  };

  return (
    <AppShellGlobal title="Conta e Perfil" eyebrow="Avatares & Preferências" recentSessions={sessions}>
      {loading || !draft ? (
        <CardGlobal>
          <p>Carregando perfil...</p>
        </CardGlobal>
      ) : (
        <ProfileStack>
          <ProfileHeroCard>
            <ProfileIdentity>
              <ProfileAvatar>
                <IconGlobal name="user" size={22} />
              </ProfileAvatar>
              <ProfileIdentityText>
                <h2>{draft.displayName}</h2>
                <p>
                  {draft.handle} · {sessions.length}{' '}
                  {sessions.length === 1 ? 'história ativa' : 'histórias ativas'} ·{' '}
                  {draft.characters.length}{' '}
                  {draft.characters.length === 1 ? 'personagem' : 'personagens'}
                </p>
              </ProfileIdentityText>
            </ProfileIdentity>

            <ProfileHeroActions>
              <EngineBadge>
                <IconGlobal name="cpu" size={16} />
                <span>
                  {draft.hasGeminiApiKey ? 'Gemini · Token Pessoal' : 'Gemini · Nuvem'}
                </span>
              </EngineBadge>
              {user ? (
                <ProfileSignOutBtn
                  type="button"
                  onClick={() => {
                    signOut();
                    navigate(buildPath('login'), { replace: true });
                  }}
                >
                  <IconGlobal name="logOut" size={14} />
                  Sair
                </ProfileSignOutBtn>
              ) : null}
            </ProfileHeroActions>
          </ProfileHeroCard>

          <TabBar role="tablist" aria-label="Seções do perfil">
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'characters'}
              $active={activeTab === 'characters'}
              onClick={() => setActiveTab('characters')}
            >
              Meus Personagens ({draft.characters.length})
            </TabButton>
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'settings'}
              $active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
            >
              Preferências &amp; Conta
            </TabButton>
          </TabBar>

          {activeTab === 'characters' ? (
            <ProfileGrid>
              <CardGlobal>
                <SectionHeading>
                  {editingCharId ? 'Editar personagem' : 'Criar personagem'}
                </SectionHeading>
                <Form onSubmit={(e) => void handleSaveCharacter(e)}>
                  <Field>
                    <Label htmlFor="charName">Nome do personagem</Label>
                    <Input
                      id="charName"
                      value={charName}
                      onChange={(e) => setCharName(e.target.value)}
                      placeholder="Ex.: Sugiyama Kousei"
                      required
                    />
                  </Field>

                  <Field>
                    <Label htmlFor="charRole">Ocupação / Papel</Label>
                    <Input
                      id="charRole"
                      value={charRole}
                      onChange={(e) => setCharRole(e.target.value)}
                      placeholder="Ex.: Estudante de Engenharia · Cavaleiro exilado"
                    />
                  </Field>

                  <Field>
                    <Label htmlFor="charDetails">Idade, gênero ou traços</Label>
                    <Input
                      id="charDetails"
                      value={charDetails}
                      onChange={(e) => setCharDetails(e.target.value)}
                      placeholder="Ex.: 25 anos · Masculino · Observador e calmo"
                    />
                  </Field>

                  <Field>
                    <Label htmlFor="charBio">Personalidade e histórico</Label>
                    <Textarea
                      id="charBio"
                      value={charBio}
                      onChange={(e) => setCharBio(e.target.value)}
                      placeholder="Como ele fala, o que valoriza, segredos ou objetivos..."
                    />
                  </Field>

                  <CharacterActions>
                    <ButtonGlobal
                      type="submit"
                      label={
                        saving
                          ? 'Salvando...'
                          : editingCharId
                            ? 'Salvar alterações'
                            : '+ Criar personagem'
                      }
                      variant="primary"
                      disabled={saving || !charName.trim()}
                    />
                    {editingCharId ? (
                      <ButtonGlobal label="Cancelar edição" onClick={resetCharacterForm} />
                    ) : null}
                  </CharacterActions>

                  {errorNotice ? <SavedMsg role="alert">{errorNotice}</SavedMsg> : null}
                  {savedNotice ? <SavedMsg role="status">{savedNotice}</SavedMsg> : null}
                </Form>
              </CardGlobal>

              <CharacterList>
                {draft.characters.length === 0 ? (
                  <EmptyHint>
                    Você ainda não criou nenhum personagem. Crie quantos quiser ao lado e escolha o
                    ativo antes de abrir uma história.
                  </EmptyHint>
                ) : (
                  draft.characters.map((char) => {
                    const isActive = draft.activeCharacterId === char.id;
                    return (
                      <CharacterCard key={char.id} $active={isActive}>
                        <CharacterTop>
                          <strong>{char.name}</strong>
                          <TagGlobal tone={isActive ? 'gold' : 'neutral'}>
                            {isActive ? 'Ativo nas histórias' : char.role}
                          </TagGlobal>
                        </CharacterTop>

                        <CharacterMeta>
                          {[char.role, char.details].filter(Boolean).join(' · ')}
                        </CharacterMeta>

                        {char.bio ? <CharacterBio>{char.bio}</CharacterBio> : null}

                        <CharacterActions>
                          {!isActive ? (
                            <ButtonGlobal
                              label="Usar este personagem"
                              variant="primary"
                              onClick={() => void handleSelectCharacter(char.id)}
                            />
                          ) : null}
                          <ButtonGlobal
                            label="Editar"
                            onClick={() => handleStartEditCharacter(char)}
                          />
                          <ButtonGlobal
                            label="Remover"
                            onClick={() => void handleDeleteCharacter(char.id)}
                          />
                        </CharacterActions>
                      </CharacterCard>
                    );
                  })
                )}
              </CharacterList>
            </ProfileGrid>
          ) : (
            <CardGlobal>
              <SectionHeading>Conta e experiência de leitura</SectionHeading>
              <Form onSubmit={(e) => void handleSaveSettings(e)}>
                <Field>
                  <Label htmlFor="displayName">Nome padrão</Label>
                  <Input
                    id="displayName"
                    value={draft.displayName}
                    onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                  />
                </Field>

                <ApiKeyBox>
                  <ApiKeyHeader>
                    <Label htmlFor="geminiApiKey">Token da API Gemini (pessoal)</Label>
                    <TagGlobal tone={draft.hasGeminiApiKey ? 'teal' : 'neutral'}>
                      {draft.hasGeminiApiKey
                        ? `Ativo (${draft.geminiApiKeyMasked ?? 'configurado'})`
                        : 'Usando padrão do servidor'}
                    </TagGlobal>
                  </ApiKeyHeader>

                  <Input
                    id="geminiApiKey"
                    type="password"
                    autoComplete="off"
                    value={geminiTokenInput}
                    onChange={(e) => setGeminiTokenInput(e.target.value)}
                    placeholder={
                      draft.hasGeminiApiKey
                        ? 'Cole um novo token para substituir o atual...'
                        : 'Cole seu token da API Gemini (Google AI Studio)...'
                    }
                  />

                  <ApiKeyHint>
                    Endpoint da API Gemini já pré-configurado. Cada login usa o próprio token de
                    forma isolada (se vazio, usa o `GEMINI_API_KEY` padrão do servidor).
                  </ApiKeyHint>

                  {draft.hasGeminiApiKey ? (
                    <CharacterActions>
                      <ButtonGlobal
                        label="Remover token pessoal"
                        disabled={saving}
                        onClick={() => void handleClearGeminiToken()}
                      />
                    </CharacterActions>
                  ) : null}
                </ApiKeyBox>

                <Field>
                  <Label htmlFor="responseTokens">
                    Tamanho da resposta (tokens e média de caracteres)
                  </Label>
                  <Select
                    id="responseTokens"
                    value={draft.preferences.responseTokens ?? 800}
                    onChange={(e) => {
                      const nextTokens = Number(e.target.value) as ResponseTokenTier;
                      setDraft({
                        ...draft,
                        preferences: {
                          ...draft.preferences,
                          responseTokens: nextTokens,
                          narrativeDensity: nextTokens >= 1200 ? 'detailed' : 'balanced',
                        },
                      });
                    }}
                  >
                    {RESPONSE_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.tokens} value={opt.tokens}>
                        {opt.fullLabel}
                      </option>
                    ))}
                  </Select>
                </Field>

                <ToggleList>
                  <CheckboxRow>
                    <span>Mostrar sugestões de ação no chat</span>
                    <input
                      type="checkbox"
                      checked={draft.preferences.showSuggestedActions}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          preferences: {
                            ...draft.preferences,
                            showSuggestedActions: e.target.checked,
                          },
                        })
                      }
                    />
                  </CheckboxRow>

                  <CheckboxRow>
                    <span>Mostrar tags técnicas do motor abaixo dos turnos</span>
                    <input
                      type="checkbox"
                      checked={draft.preferences.showEngineEvents}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          preferences: {
                            ...draft.preferences,
                            showEngineEvents: e.target.checked,
                          },
                        })
                      }
                    />
                  </CheckboxRow>

                  <CheckboxRow>
                    <span>Revelar pensamentos privados dos NPCs no painel Mundo vivo</span>
                    <input
                      type="checkbox"
                      checked={Boolean(draft.preferences.showNpcThoughts)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          preferences: {
                            ...draft.preferences,
                            showNpcThoughts: e.target.checked,
                          },
                        })
                      }
                    />
                  </CheckboxRow>
                </ToggleList>

                <ButtonGlobal
                  type="submit"
                  label={saving ? 'Salvando...' : 'Salvar preferências'}
                  variant="primary"
                  disabled={saving}
                />

                {errorNotice ? <SavedMsg role="alert">{errorNotice}</SavedMsg> : null}
                {savedNotice ? <SavedMsg role="status">{savedNotice}</SavedMsg> : null}
              </Form>
            </CardGlobal>
          )}
        </ProfileStack>
      )}
    </AppShellGlobal>
  );
}
