import { useCallback, useEffect, useState } from 'react';
import type { IGameSession, IStory, ResponseTokenTier } from '@storyforge/shared';
import { sessionService } from '@/services/sessionService';

export function useGameSession(sessionId?: string) {
  const [sessions, setSessions] = useState<IGameSession[]>([]);
  const [session, setSession] = useState<IGameSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingActionText, setPendingActionText] = useState<string | null>(null);
  const [streamPhase, setStreamPhase] = useState<string | null>(null);
  const [partialNarration, setPartialNarration] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const loadAllSessions = useCallback(async () => {
    const data = await sessionService.listSessions();
    setSessions(data);
    return data;
  }, []);

  const loadSession = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const found = await sessionService.getSessionById(id);
      setSession(found);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const task = sessionId
      ? sessionService.getSessionById(sessionId).then((found) => {
          if (active) setSession(found);
        })
      : sessionService.listSessions().then((data) => {
          if (active) setSessions(data);
        });

    void task
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar sessão.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  const createSession = useCallback(
    async (
      story: IStory,
      protagonist?: {
        name?: string;
        role?: string;
        bio?: string;
        responseTokens?: ResponseTokenTier;
      },
    ) => {
      setError(null);
      const created = await sessionService.createSession(story, protagonist);
      setSessions((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const deleteSession = useCallback(async (id: string) => {
    setError(null);
    await sessionService.deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const sendAction = useCallback(
    async (actionText: string, responseTokens?: ResponseTokenTier) => {
      if (!session || !actionText.trim()) return null;
      const trimmed = actionText.trim();
      setError(null);
      setSending(true);
      setPendingActionText(trimmed);
      setStreamPhase(null);
      setPartialNarration(null);
      try {
        const res = await sessionService.sendAction(
          session.id,
          {
            actionText: trimmed,
            idempotencyKey: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            responseTokens,
          },
          (progress) => {
            setStreamPhase(progress.phase);
            if (progress.partialNarration) {
              setPartialNarration(progress.partialNarration);
            }
          },
        );
        setSession(res.session);
        return res;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Falha ao enviar ação.';
        setError(message);
        return null;
      } finally {
        setPendingActionText(null);
        setStreamPhase(null);
        setPartialNarration(null);
        setSending(false);
      }
    },
    [session],
  );

  const undoLastTurn = useCallback(async () => {
    if (!session) return null;
    setError(null);
    setUndoing(true);
    try {
      const restored = await sessionService.undoLastTurn(session.id);
      setSession(restored);
      return restored;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível desfazer o turno.';
      setError(message);
      return null;
    } finally {
      setUndoing(false);
    }
  }, [session]);

  const regenerateLastTurn = useCallback(
    async (responseTokens?: ResponseTokenTier) => {
      if (!session) return null;
      const lastPlayerTurn = [...session.turns]
        .reverse()
        .find((turn) => turn.speaker === 'player');
      if (!lastPlayerTurn) return null;

      const textToResend = lastPlayerTurn.text.trim();
      if (!textToResend) return null;

      setError(null);
      setSending(true);
      setPendingActionText(textToResend);
      setStreamPhase('Regenerando última resposta...');
      setPartialNarration(null);
      try {
        const restored = await sessionService.undoLastTurn(session.id);
        setSession(restored);

        const res = await sessionService.sendAction(
          restored.id,
          {
            actionText: textToResend,
            idempotencyKey: `regen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            responseTokens,
          },
          (progress) => {
            setStreamPhase(progress.phase);
            if (progress.partialNarration) {
              setPartialNarration(progress.partialNarration);
            }
          },
        );
        setSession(res.session);
        return res;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Não foi possível regenerar a última resposta.';
        setError(message);
        return null;
      } finally {
        setPendingActionText(null);
        setStreamPhase(null);
        setPartialNarration(null);
        setSending(false);
      }
    },
    [session],
  );

  const resetSession = useCallback(async () => {
    if (!session) return null;
    setError(null);
    setResetting(true);
    try {
      const fresh = await sessionService.resetSession(session.id);
      setSession(fresh);
      return fresh;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao resetar a partida.';
      setError(message);
      return null;
    } finally {
      setResetting(false);
    }
  }, [session]);

  return {
    sessions,
    session,
    loading,
    sending,
    undoing,
    resetting,
    error,
    clearError,
    pendingActionText,
    streamPhase,
    partialNarration,
    loadAllSessions,
    loadSession,
    createSession,
    deleteSession,
    sendAction,
    undoLastTurn,
    regenerateLastTurn,
    resetSession,
  };
}
