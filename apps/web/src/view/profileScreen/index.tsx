import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  IAdminSettings,
  IPlayerCharacter,
  IUserAccountSummary,
  IUserProfile,
  IWaitlistEntry,
  ResponseTokenTier,
  UserRole,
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
import { authService } from '@/services/authService';
import { buildPath } from '@/utils/buildPath';
import {
  AdminBadgesRow,
  AdminUserCard,
  AdminUserInfo,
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

type ProfileTab = 'characters' | 'settings' | 'admin';

export function ProfileScreen() {
  const navigate = useNavigate();
  const { user, signOut, markHasGeminiKey } = useAuth();
  const { profile, loading, saving, updateProfile } = useProfile();
  const { sessions } = useGameSession();
  const isAdmin = user?.role === 'admin';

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

  const [adminUsers, setAdminUsers] = useState<IUserAccountSummary[]>([]);
  const [adminSettings, setAdminSettings] = useState<IAdminSettings>({
    maxUsers: 2,
    currentUsers: 1,
  });
  const [maxUsersInput, setMaxUsersInput] = useState('2');
  const [waitlist, setWaitlist] = useState<IWaitlistEntry[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminSaving, setAdminSaving] = useState(false);
  const [savingLimit, setSavingLimit] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('user');
  const [adminNotice, setAdminNotice] = useState('');
  const [adminError, setAdminError] = useState('');

  const loadAdminUsers = async () => {
    setAdminLoading(true);
    setAdminError('');
    try {
      const [list, settings, queue] = await Promise.all([
        authService.listUsers(),
        authService.getAdminSettings(),
        authService.listWaitlist(),
      ]);
      setAdminUsers(list);
      setAdminSettings(settings);
      setMaxUsersInput(String(settings.maxUsers));
      setWaitlist(queue);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Erro ao listar usuários.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleSaveMaxUsers = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(maxUsersInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      setAdminError('Informe um número inteiro entre 1 e 100.');
      return;
    }
    setAdminError('');
    setAdminNotice('');
    setSavingLimit(true);
    try {
      const updated = await authService.updateAdminSettings(parsed);
      setAdminSettings(updated);
      setMaxUsersInput(String(updated.maxUsers));
      setAdminNotice(`Limite atualizado para ${updated.maxUsers} ${updated.maxUsers === 1 ? 'usuário' : 'usuários'}.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Erro ao atualizar limite.');
    } finally {
      setSavingLimit(false);
    }
  };

  const handleRemoveWaitlist = async (entry: IWaitlistEntry) => {
    setAdminError('');
    setAdminNotice('');
    try {
      await authService.deleteWaitlistEntry(entry.id);
      setWaitlist((prev) => prev.filter((item) => item.id !== entry.id));
      setAdminNotice(`"${entry.email}" removido da fila de espera.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Erro ao remover da fila.');
    }
  };

  const draft = editedDraft ?? profile;

  const handleCreateAdminUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || newUserPassword.length < 6) return;
    setAdminError('');
    setAdminNotice('');
    setAdminSaving(true);
    try {
      const created = await authService.createUser({
        displayName: newUserName.trim(),
        login: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
      });
      setAdminUsers((prev) => [...prev, created]);
      setAdminSettings((prev) => ({ ...prev, currentUsers: prev.currentUsers + 1 }));
      setWaitlist((prev) => prev.filter((item) => item.email !== created.login));
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('user');
      setAdminNotice(`Usuário "${created.displayName}" criado no banco.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Erro ao criar usuário.');
    } finally {
      setAdminSaving(false);
    }
  };

  const handleDeleteAdminUser = async (target: IUserAccountSummary) => {
    setAdminError('');
    setAdminNotice('');
    try {
      await authService.deleteUser(target.id);
      setAdminUsers((prev) => prev.filter((item) => item.id !== target.id));
      setAdminSettings((prev) => ({ ...prev, currentUsers: Math.max(1, prev.currentUsers - 1) }));
      setAdminNotice(`Conta "${target.login}" removida.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Erro ao remover usuário.');
    }
  };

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
      if (geminiTokenInput.trim()) {
        markHasGeminiKey(Boolean(saved.hasGeminiApiKey));
      }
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
      markHasGeminiKey(false);
      setSavedNotice('Chave pessoal do Gemini removida.');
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
                  {draft.hasGeminiApiKey ? 'Gemini · Chave Pessoal' : 'Chave Gemini pendente'}
                </span>
              </EngineBadge>
              {isAdmin ? <TagGlobal tone="gold">Admin</TagGlobal> : null}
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
            {isAdmin ? (
              <TabButton
                type="button"
                role="tab"
                aria-selected={activeTab === 'admin'}
                $active={activeTab === 'admin'}
                onClick={() => {
                  setActiveTab('admin');
                  void loadAdminUsers();
                }}
              >
                Usuários (Admin)
              </TabButton>
            ) : null}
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
          ) : activeTab === 'settings' ? (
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
                    <Label htmlFor="geminiApiKey">Chave da API Gemini (pessoal)</Label>
                    <TagGlobal tone={draft.hasGeminiApiKey ? 'teal' : 'neutral'}>
                      {draft.hasGeminiApiKey
                        ? `Ativa (${draft.geminiApiKeyMasked ?? 'configurada'})`
                        : 'Não configurada'}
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
                        ? 'Cole uma nova chave para substituir a atual...'
                        : 'Cole sua chave pessoal da API Gemini (Google AI Studio)...'
                    }
                  />

                  <ApiKeyHint>
                    Cada conta usa exclusivamente sua própria chave pessoal da API Gemini salva de
                    forma privada no banco (não existe chave pública compartilhada no servidor).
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
          ) : (
            <ProfileStack>
              <CardGlobal>
                <SectionHeading>Limite de vagas &amp; cadastro</SectionHeading>
                <Form onSubmit={(e) => void handleSaveMaxUsers(e)}>
                  <ApiKeyHeader>
                    <Label htmlFor="adminMaxUsers">
                      Máximo de usuários permitidos no app
                    </Label>
                    <TagGlobal
                      tone={
                        adminSettings.currentUsers >= adminSettings.maxUsers ? 'gold' : 'teal'
                      }
                    >
                      {adminSettings.currentUsers} / {adminSettings.maxUsers} vagas ocupadas
                    </TagGlobal>
                  </ApiKeyHeader>
                  <Input
                    id="adminMaxUsers"
                    type="number"
                    min={1}
                    max={100}
                    value={maxUsersInput}
                    onChange={(e) => setMaxUsersInput(e.target.value)}
                    required
                  />
                  <ApiKeyHint>
                    Enquanto houver vagas livres, novos usuários conseguem se cadastrar pela tela
                    de login. Quando atingir o limite, qualquer novo cadastro entra automaticamente
                    na fila de espera abaixo.
                  </ApiKeyHint>
                  <CharacterActions>
                    <ButtonGlobal
                      type="submit"
                      label={savingLimit ? 'Salvando limite...' : 'Salvar limite de usuários'}
                      variant="primary"
                      disabled={savingLimit}
                    />
                  </CharacterActions>
                </Form>
              </CardGlobal>

              <ProfileGrid>
                <CardGlobal>
                  <SectionHeading>Criar usuário manualmente</SectionHeading>
                  <Form onSubmit={(e) => void handleCreateAdminUser(e)}>
                    <Field>
                      <Label htmlFor="adminNewName">Nome de exibição</Label>
                      <Input
                        id="adminNewName"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="Ex.: Convidado"
                        required
                      />
                    </Field>

                    <Field>
                      <Label htmlFor="adminNewEmail">E-mail de acesso</Label>
                      <Input
                        id="adminNewEmail"
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="usuario@exemplo.com"
                        required
                      />
                    </Field>

                    <Field>
                      <Label htmlFor="adminNewPassword">Senha inicial</Label>
                      <Input
                        id="adminNewPassword"
                        type="password"
                        minLength={6}
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        required
                      />
                    </Field>

                    <Field>
                      <Label htmlFor="adminNewRole">Perfil de acesso</Label>
                      <Select
                        id="adminNewRole"
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      >
                        <option value="user">Usuário padrão</option>
                        <option value="admin">Administrador</option>
                      </Select>
                    </Field>

                    <ButtonGlobal
                      type="submit"
                      label={adminSaving ? 'Criando...' : '+ Criar usuário'}
                      variant="primary"
                      disabled={
                        adminSaving ||
                        !newUserName.trim() ||
                        !newUserEmail.trim() ||
                        newUserPassword.length < 6
                      }
                    />

                    {adminError ? <SavedMsg role="alert">{adminError}</SavedMsg> : null}
                    {adminNotice ? <SavedMsg role="status">{adminNotice}</SavedMsg> : null}
                  </Form>
                </CardGlobal>

                <CharacterList>
                  <SectionHeading>Contas ativas ({adminUsers.length})</SectionHeading>
                  {adminLoading ? (
                    <EmptyHint>Carregando contas cadastradas...</EmptyHint>
                  ) : adminUsers.length === 0 ? (
                    <EmptyHint>Nenhuma conta encontrada no banco.</EmptyHint>
                  ) : (
                    adminUsers.map((account) => (
                      <AdminUserCard key={account.id}>
                        <AdminUserInfo>
                          <strong>{account.displayName}</strong>
                          <span>{account.login}</span>
                          <AdminBadgesRow>
                            <TagGlobal tone={account.role === 'admin' ? 'gold' : 'neutral'}>
                              {account.role === 'admin' ? 'Admin' : 'Usuário'}
                            </TagGlobal>
                            <TagGlobal tone={account.hasGeminiApiKey ? 'teal' : 'neutral'}>
                              {account.hasGeminiApiKey ? 'Chave Gemini ativa' : 'Sem chave Gemini'}
                            </TagGlobal>
                          </AdminBadgesRow>
                        </AdminUserInfo>

                        {account.id !== user?.id ? (
                          <ButtonGlobal
                            label="Remover"
                            onClick={() => void handleDeleteAdminUser(account)}
                          />
                        ) : null}
                      </AdminUserCard>
                    ))
                  )}

                  <SectionHeading>Fila de espera ({waitlist.length})</SectionHeading>
                  {waitlist.length === 0 ? (
                    <EmptyHint>Ninguém aguardando na fila de espera no momento.</EmptyHint>
                  ) : (
                    waitlist.map((entry, idx) => (
                      <AdminUserCard key={entry.id}>
                        <AdminUserInfo>
                          <strong>
                            #{idx + 1} · {entry.displayName}
                          </strong>
                          <span>{entry.email}</span>
                        </AdminUserInfo>
                        <CharacterActions>
                          <ButtonGlobal
                            label="Usar no formulário"
                            onClick={() => {
                              setNewUserName(entry.displayName);
                              setNewUserEmail(entry.email);
                            }}
                          />
                          <ButtonGlobal
                            label="Dispensar"
                            onClick={() => void handleRemoveWaitlist(entry)}
                          />
                        </CharacterActions>
                      </AdminUserCard>
                    ))
                  )}
                </CharacterList>
              </ProfileGrid>
            </ProfileStack>
          )}
        </ProfileStack>
      )}
    </AppShellGlobal>
  );
}
