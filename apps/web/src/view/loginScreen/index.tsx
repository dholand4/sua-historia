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
} from './style';

export function LoginScreen() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!login.trim() || !password) return;

    setError('');
    setSubmitting(true);
    try {
      await signIn({ login: login.trim(), password });
      navigate(buildPath('home'), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível fazer login.');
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
            <p>Entre com seu login configurado no ambiente local.</p>
          </LoginHeaderText>
        </LoginHeader>

        <LoginForm onSubmit={(e) => void handleSubmit(e)}>
          <Field>
            <Label htmlFor="loginUser">Usuário</Label>
            <Input
              id="loginUser"
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Ex.: daniel ou jogador2"
              required
            />
          </Field>

          <Field>
            <Label htmlFor="loginPassword">Senha</Label>
            <Input
              id="loginPassword"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </Field>

          {error ? <ErrorText role="alert">{error}</ErrorText> : null}

          <ButtonGlobal
            type="submit"
            label={submitting ? 'Entrando...' : 'Entrar'}
            variant="primary"
            fullWidth
            disabled={submitting || !login.trim() || !password}
          />

          <HintText>
            Histórias publicadas são compartilhadas entre os dois logins, mas o progresso das
            partidas, personagens e token Gemini são individuais.
          </HintText>
        </LoginForm>
      </LoginCard>
    </LoginViewport>
  );
}
