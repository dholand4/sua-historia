import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import anistageLogo from '@/assets/anistage-logo.jpg';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { useAuth } from '@/hooks/useAuth';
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

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!login.trim() || !password) return;
    if (mode === 'register' && !displayName.trim()) return;

    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          displayName: displayName.trim(),
          login: login.trim(),
          password,
          geminiApiKey: geminiApiKey.trim() || undefined,
        });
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

          {mode === 'register' ? (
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

          <ButtonGlobal
            type="submit"
            label={
              submitting
                ? mode === 'register'
                  ? 'Criando conta...'
                  : 'Entrando...'
                : mode === 'register'
                  ? 'Criar conta'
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
