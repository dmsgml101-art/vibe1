import { Check, Clock, HelpCircle, KeyRound, Lock, Pause, Volume2, VolumeX } from 'lucide-react';
import { MAX_HINTS, ROOMS } from '../data/rooms';
import { formatTimeMMSS } from '../hooks/useEscapeGame';
import type { GameSession, RoomId } from '../types/game';

interface TopBarProps {
  session: GameSession;
  remainingSeconds: number | null;
  onGoHome: () => void;
  onSelectRoom: (roomId: RoomId) => void;
  onToggleSound: () => void;
  onOpenTeacher: () => void;
}

export function TopBar({
  session,
  remainingSeconds,
  onGoHome,
  onSelectRoom,
  onToggleSound,
  onOpenTeacher,
}: TopBarProps) {
  if (session.phase === 'LOBBY') {
    return (
      <header className="no-print sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-50"
          >
            중앙 정보연구소
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a href="#setup" className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-300">
              시작 설정
            </a>
            <a href="#rules" className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-300">
              수업 규칙
            </a>
            <a href="#rooms" className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-300">
              5개 연구실
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenTeacher}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:border-sky-500/60 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>교사용 안내</span>
          </button>
        </div>
      </header>
    );
  }

  const isLowTime =
    session.timerMode === 'COUNTDOWN' &&
    !session.isOvertime &&
    remainingSeconds !== null &&
    remainingSeconds <= 300;

  const timerDisplay =
    session.timerMode === 'COUNTDOWN' && !session.isOvertime
      ? formatTimeMMSS(remainingSeconds ?? 0)
      : formatTimeMMSS(session.elapsedSeconds);

  const highestReachable = Math.min(5, session.unlockedRooms.length + 1) as RoomId;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B1120]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 md:flex-nowrap md:px-6">
        {/* Zone 1: Brand & Team */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-50 transition-colors hover:text-sky-300"
          >
            중앙 정보연구소
          </button>
          <span className="text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="max-w-[150px] truncate text-sm font-medium text-slate-300">
            {session.teamName || '탐구 모둠'}
          </span>
        </div>

        {/* Zone 2: 5-Room Stepper */}
        <nav aria-label="연구실 진행 단계" className="order-3 flex w-full items-center justify-center gap-1.5 md:order-2 md:w-auto">
          {ROOMS.map((room) => {
            const isUnlocked = session.unlockedRooms.includes(room.id);
            const isCurrent = session.phase === 'PLAYING' && session.currentRoom === room.id;
            const canEnter = isUnlocked || room.id <= highestReachable;

            return (
              <button
                key={room.id}
                type="button"
                disabled={!canEnter}
                onClick={() => onSelectRoom(room.id)}
                className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 md:px-3 ${
                  isCurrent
                    ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                    : isUnlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                      : canEnter
                        ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                        : 'cursor-not-allowed border-slate-800/80 bg-slate-900/40 text-slate-500'
                }`}
              >
                {isUnlocked ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : !canEnter ? (
                  <Lock className="h-3 w-3 shrink-0 text-slate-600" aria-hidden="true" />
                ) : null}
                <span className="font-mono-num">{room.code}</span>
                <span className="hidden lg:inline">{room.shortTitle}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Timer, Hints, Audio, Teacher */}
        <div className="order-2 flex shrink-0 items-center gap-3 md:order-3 md:gap-4">
          <div
            className={`flex items-center gap-1.5 text-sm font-semibold ${
              session.isPaused
                ? 'text-slate-400'
                : session.isOvertime
                  ? 'text-amber-300'
                  : isLowTime
                    ? 'text-amber-300'
                    : 'text-slate-100'
            }`}
            title={session.timerMode === 'COUNTDOWN' ? '남은 시간' : '경과 시간'}
          >
            {session.isPaused ? (
              <Pause className="h-4 w-4 text-slate-400" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
            )}
            <span className="font-mono-num text-base">{timerDisplay}</span>
            {session.isOvertime && <span className="text-xs font-medium text-amber-300">연장</span>}
            {isLowTime && !session.isPaused && <span className="hidden text-xs text-amber-300 sm:inline">임박</span>}
          </div>

          <span className="text-slate-700" aria-hidden="true">
            ·
          </span>

          <div className="flex items-center gap-1.5 text-sm text-slate-200" title="모둠별 남은 힌트 횟수">
            <HelpCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span className="whitespace-nowrap text-xs text-slate-400">힌트</span>
            <span className="font-mono-num font-semibold text-amber-300">
              {session.hintsRemaining}/{MAX_HINTS}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={session.soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            title={session.soundEnabled ? '효과음 켜짐' : '효과음 꺼짐'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
          >
            {session.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
          </button>

          <button
            type="button"
            onClick={onOpenTeacher}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/60 hover:text-sky-300"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>교사용</span>
          </button>
        </div>
      </div>
    </header>
  );
}
