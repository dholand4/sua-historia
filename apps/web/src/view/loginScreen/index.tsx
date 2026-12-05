import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { IRegistrationStatus } from '@storyforge/shared';
import anistageLogo from '@/assets/anistage-logo.jpg';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { buildPath } from '@/utils/buildPath';
import {
  ErrorText,
  Field,
  HintText,
  Input,
  Label,
  LoginBrandImg,
  LoginCard,
  LoginForm,
  LoginHeader,
  LoginHeaderText,
  LoginViewport,
  ModeTabBtn,
  ModeTabRow,
  StatusBanner,
  WaitlistNotice,
} from './style';

type AuthMode = 'login' | 'register';

export function LoginScreen() {
  const navigate = useNavigate();
  const { signIn, register } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [waitlistMsg, setWaitlistMsg] = useState<{ position: number; message: string } | null>(null);
  const [regStatus, setRegStatus] = useState<IRegistrationStatus | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setWaitlistMsg(null);
    if (nextMode === 'register') {
      void authService
        .getRegistrationStatus()
        .then((status) => setRegStatus(status))
        .catch(() => {
          // status informativo opcional
        });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!login.trim() || !password) return;
    if (mode === 'register' && !displayName.trim()) return;

    setError('');
    setWaitlistMsg(null);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const result = await register({
          displayName: displayName.trim(),
          login: login.trim(),
          password,
          geminiApiKey: geminiApiKey.trim() || undefined,
        });
        if (result.waitlisted) {
          setWaitlistMsg({ position: result.position, message: result.message });
          setPassword('');
          setRegStatus({
            maxUsers: result.maxUsers,
            currentUsers: result.maxUsers,
            slotsAvailable: 0,
            isFull: true,
          });
          return;
        }
      } else {
        await signIn({ login: login.trim(), password });
      }
      navigate(buildPath('home'), { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'register'
            ? 'Não foi possível criar a conta.'
            : 'Não foi possível fazer login.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isWaitlistMode = mode === 'register' && Boolean(regStatus?.isFull);

  return (
    <LoginViewport>
      <LoginCard>
        <LoginHeader>
          <LoginBrandImg src={anistageLogo} alt="Storyforge" />
          <LoginHeaderText>
            <h1>Storyforge · Acesso</h1>
            <p>
              {mode === 'login'
                ? 'Entre com seu e-mail e senha cadastrados.'
                : isWaitlistMode
                  ? 'Vagas preenchidas — entre na fila de espera.'
                  : 'Crie sua conta para jogar com progresso individual.'}
            </p>
          </LoginHeaderText>
        </LoginHeader>

        <ModeTabRow role="tablist" aria-label="Modo de acesso">
          <ModeTabBtn
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            $active={mode === 'login'}
            onClick={() => switchMode('login')}
          >
            Entrar
          </ModeTabBtn>
          <ModeTabBtn
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            $active={mode === 'register'}
            onClick={() => switchMode('register')}
          >
            Criar conta
          </ModeTabBtn>
        </ModeTabRow>

        <LoginForm onSubmit={(e) => void handleSubmit(e)}>
          {mode === 'register' && regStatus ? (
            <StatusBanner $full={regStatus.isFull}>
              {regStatus.isFull
                ? `Limite atual de ${regStatus.maxUsers} ${regStatus.maxUsers === 1 ? 'vaga atingido' : 'vagas atingido'}. Preencha abaixo para entrar na fila de espera.`
                : `${regStatus.slotsAvailable} ${regStatus.slotsAvailable === 1 ? 'vaga disponível' : 'vagas disponíveis'} no momento (${regStatus.currentUsers}/${regStatus.maxUsers}).`}
            </StatusBanner>
          ) : null}

          {mode === 'register' ? (
            <Field>
              <Label htmlFor="registerName">Nome de exibição</Label>
              <Input
                id="registerName"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ex.: Maria Silva"
                required
              />
            </Field>
          ) : null}

          <Field>
            <Label htmlFor="loginUser">E-mail</Label>
            <Input
              id="loginUser"
              type="email"
              autoComplete={mode === 'login' ? 'username' : 'email'}
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="voce@exemplo.com"
              required
            />
          </Field>

          <Field>
            <Label htmlFor="loginPassword">Senha</Label>
            <Input
              id="loginPassword"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Mínimo de 6 caracteres' : '••••••••'}
              minLength={mode === 'register' ? 6 : undefined}
              required
            />
          </Field>

          {mode === 'register' && !isWaitlistMode ? (
            <Field>
              <Label htmlFor="registerGeminiKey">Chave da API Gemini (opcional agora)</Label>
              <Input
                id="registerGeminiKey"
                type="password"
                autoComplete="off"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="Cole agora ou cadastre ao entrar (AIzaSy...)"
              />
            </Field>
          ) : null}

          {error ? <ErrorText role="alert">{error}</ErrorText> : null}

          {waitlistMsg ? (
            <WaitlistNotice role="status">
              <strong>Fila de espera · Posição #{waitlistMsg.position}</strong>
              <span>{waitlistMsg.message}</span>
            </WaitlistNotice>
          ) : null}

          <ButtonGlobal
            type="submit"
            label={
              submitting
                ? mode === 'register'
                  ? 'Enviando...'
                  : 'Entrando...'
                : mode === 'register'
                  ? isWaitlistMode
                    ? 'Entrar na fila de espera'
                    : 'Criar conta'
                  : 'Entrar'
            }
            variant="primary"
            fullWidth
            disabled={
              submitting ||
              !login.trim() ||
              !password ||
              (mode === 'register' && !displayName.trim())
            }
          />

          <HintText>
            Cada usuário usa a própria chave pessoal da API Gemini (não há chave pública
            compartilhada). Histórias publicadas são compartilhadas, mas seu progresso, personagens
            e chave são privados.
          </HintText>
        </LoginForm>
      </LoginCard>
    </LoginViewport>
  );
}
