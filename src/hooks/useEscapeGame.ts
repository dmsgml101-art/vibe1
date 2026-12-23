import { useCallback, useEffect, useMemo, useState } from 'react';
import { MAX_HINTS } from '../data/rooms';
import type { CertificatePayload, GameSession, RoomId, TimerMode } from '../types/game';
import { playClickSound, playErrorSound, playEscapeFanfare, playUnlockSound } from '../utils/sound';

const STORAGE_KEY = 'central-info-lab-escape-v1';

const DEFAULT_ATTEMPTS: Record<RoomId, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
};

function createInitialSession(): GameSession {
  return {
    phase: 'LOBBY',
    teamName: '',
    members: [],
    timerMode: 'COUNTDOWN',
    durationMinutes: 35,
    elapsedSeconds: 0,
    isPaused: false,
    isOvertime: false,
    currentRoom: 1,
    unlockedRooms: [],
    hintsRemaining: MAX_HINTS,
    revealedHintRooms: [],
    roomAttempts: { ...DEFAULT_ATTEMPTS },
    startedAtIso: null,
    completedAtIso: null,
    certificateId: null,
    soundEnabled: true,
  };
}

function generateCertificateId(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CIL-${y}${m}${d}-${rand}`;
}

function loadSavedSession(): GameSession {
  if (typeof window === 'undefined') return createInitialSession();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSession();
    const parsed = JSON.parse(raw) as Partial<GameSession>;
    return {
      ...createInitialSession(),
      ...parsed,
      roomAttempts: { ...DEFAULT_ATTEMPTS, ...(parsed.roomAttempts ?? {}) },
      unlockedRooms: Array.isArray(parsed.unlockedRooms) ? parsed.unlockedRooms : [],
      revealedHintRooms: Array.isArray(parsed.revealedHintRooms) ? parsed.revealedHintRooms : [],
      members: Array.isArray(parsed.members) ? parsed.members : [],
    };
  } catch {
    return createInitialSession();
  }
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatKoreanDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}초`;
  return `${mins}분 ${String(secs).padStart(2, '0')}초`;
}

export function useEscapeGame() {
  const [session, setSession] = useState<GameSession>(loadSavedSession);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [session]);

  useEffect(() => {
    if (session.phase !== 'PLAYING' || session.isPaused) return;

    const timer = window.setInterval(() => {
      setSession((prev) => {
        if (prev.phase !== 'PLAYING' || prev.isPaused) return prev;
        const nextElapsed = prev.elapsedSeconds + 1;
        const totalLimit = prev.durationMinutes * 60;

        if (prev.timerMode === 'COUNTDOWN' && !prev.isOvertime && nextElapsed >= totalLimit) {
          playErrorSound(prev.soundEnabled);
          return {
            ...prev,
            elapsedSeconds: totalLimit,
            phase: 'TIME_OVER',
          };
        }

        return {
          ...prev,
          elapsedSeconds: nextElapsed,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [session.phase, session.isPaused]);

  const remainingSeconds = useMemo(() => {
    if (session.timerMode === 'STOPWATCH') return null;
    const totalLimit = session.durationMinutes * 60;
    return Math.max(0, totalLimit - session.elapsedSeconds);
  }, [session.timerMode, session.durationMinutes, session.elapsedSeconds]);

  const hasSavedProgress = useMemo(() => {
    return (
      session.phase === 'LOBBY' &&
      session.startedAtIso !== null &&
      session.teamName.trim().length > 0 &&
      (session.elapsedSeconds > 0 || session.unlockedRooms.length > 0)
    );
  }, [session.phase, session.startedAtIso, session.teamName, session.elapsedSeconds, session.unlockedRooms.length]);

  const startNewGame = useCallback(
    (teamName: string, members: string[], timerMode: TimerMode, durationMinutes: number) => {
      playClickSound(session.soundEnabled);
      setSession((prev) => ({
        ...createInitialSession(),
        soundEnabled: prev.soundEnabled,
        phase: 'PLAYING',
        teamName: teamName.trim(),
        members,
        timerMode,
        durationMinutes,
        startedAtIso: new Date().toISOString(),
      }));
    },
    [session.soundEnabled],
  );

  const resumeSavedGame = useCallback(() => {
    playClickSound(session.soundEnabled);
    setSession((prev) => ({
      ...prev,
      phase: prev.unlockedRooms.length === 5 ? 'ESCAPED' : 'PLAYING',
      isPaused: false,
    }));
  }, [session.soundEnabled]);

  const returnToLobby = useCallback(() => {
    playClickSound(session.soundEnabled);
    setSession((prev) => ({
      ...prev,
      phase: 'LOBBY',
      isPaused: true,
    }));
  }, [session.soundEnabled]);

  const resetAll = useCallback(() => {
    playClickSound(session.soundEnabled);
    setSession((prev) => ({
      ...createInitialSession(),
      soundEnabled: prev.soundEnabled,
    }));
  }, [session.soundEnabled]);

  const toggleSound = useCallback(() => {
    setSession((prev) => {
      const next = !prev.soundEnabled;
      if (next) playClickSound(true);
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const togglePause = useCallback(() => {
    setSession((prev) => {
      playClickSound(prev.soundEnabled);
      return { ...prev, isPaused: !prev.isPaused };
    });
  }, []);

  const addBonusMinutes = useCallback((minutes: number) => {
    setSession((prev) => {
      playClickSound(prev.soundEnabled);
      return {
        ...prev,
        durationMinutes: Math.min(90, prev.durationMinutes + minutes),
        phase: prev.phase === 'TIME_OVER' ? 'PLAYING' : prev.phase,
      };
    });
  }, []);

  const continueInOvertime = useCallback(() => {
    setSession((prev) => {
      playClickSound(prev.soundEnabled);
      return {
        ...prev,
        phase: 'PLAYING',
        isOvertime: true,
        isPaused: false,
      };
    });
  }, []);

  const recordWrongAttempt = useCallback((roomId: RoomId) => {
    setSession((prev) => {
      playErrorSound(prev.soundEnabled);
      return {
        ...prev,
        roomAttempts: {
          ...prev.roomAttempts,
          [roomId]: (prev.roomAttempts[roomId] ?? 0) + 1,
        },
      };
    });
  }, []);

  const unlockRoom = useCallback((roomId: RoomId) => {
    setSession((prev) => {
      const alreadyUnlocked = prev.unlockedRooms.includes(roomId);
      const nextUnlocked = alreadyUnlocked
        ? prev.unlockedRooms
        : ([...prev.unlockedRooms, roomId].sort((a, b) => a - b) as RoomId[]);

      if (nextUnlocked.length === 5 && roomId === 5) {
        playEscapeFanfare(prev.soundEnabled);
      } else {
        playUnlockSound(prev.soundEnabled);
      }

      return {
        ...prev,
        unlockedRooms: nextUnlocked,
      };
    });
  }, []);

  const goToRoom = useCallback((roomId: RoomId, forceTeacherJump = false) => {
    setSession((prev) => {
      const highestReachable = Math.min(5, prev.unlockedRooms.length + 1) as RoomId;
      if (!forceTeacherJump && roomId > highestReachable && !prev.unlockedRooms.includes(roomId)) {
        return prev;
      }
      playClickSound(prev.soundEnabled);
      return {
        ...prev,
        phase: prev.phase === 'LOBBY' || prev.phase === 'ESCAPED' ? 'PLAYING' : prev.phase,
        currentRoom: roomId,
      };
    });
  }, []);

  const finishEscape = useCallback(() => {
    setSession((prev) => {
      playEscapeFanfare(prev.soundEnabled);
      return {
        ...prev,
        phase: 'ESCAPED',
        isPaused: true,
        completedAtIso: prev.completedAtIso ?? new Date().toISOString(),
        certificateId: prev.certificateId ?? generateCertificateId(),
      };
    });
  }, []);

  const consumeHint = useCallback((roomId: RoomId): boolean => {
    let success = false;
    setSession((prev) => {
      if (prev.revealedHintRooms.includes(roomId)) {
        success = true;
        return prev;
      }
      if (prev.hintsRemaining <= 0) {
        playErrorSound(prev.soundEnabled);
        return prev;
      }
      success = true;
      playClickSound(prev.soundEnabled);
      return {
        ...prev,
        hintsRemaining: prev.hintsRemaining - 1,
        revealedHintRooms: [...prev.revealedHintRooms, roomId],
      };
    });
    return success;
  }, []);

  const certificatePayload = useMemo<CertificatePayload>(() => {
    const completedDate = session.completedAtIso ? new Date(session.completedAtIso) : new Date();
    const completedDateLabel = `${completedDate.getFullYear()}년 ${completedDate.getMonth() + 1}월 ${completedDate.getDate()}일`;
    const totalAttempts = Object.values(session.roomAttempts).reduce((sum, n) => sum + n, 0);

    return {
      teamName: session.teamName || '정보 탐구 모둠',
      members: session.members,
      elapsedSeconds: session.elapsedSeconds,
      remainingSeconds,
      timerMode: session.timerMode,
      durationMinutes: session.durationMinutes,
      isOvertime: session.isOvertime,
      hintsUsed: MAX_HINTS - session.hintsRemaining,
      totalHints: MAX_HINTS,
      totalAttempts,
      completedDateLabel,
      certificateId: session.certificateId ?? generateCertificateId(),
    };
  }, [session, remainingSeconds]);

  return {
    session,
    remainingSeconds,
    hasSavedProgress,
    certificatePayload,
    startNewGame,
    resumeSavedGame,
    returnToLobby,
    resetAll,
    toggleSound,
    togglePause,
    addBonusMinutes,
    continueInOvertime,
    recordWrongAttempt,
    unlockRoom,
    goToRoom,
    finishEscape,
    consumeHint,
  };
}
