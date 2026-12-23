import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  PauseCircle,
  RotateCcw,
} from 'lucide-react';
import { getRoomById, MAX_HINTS } from '../data/rooms';
import type { GameSession, RoomId } from '../types/game';
import { RoomBanner } from './RoomBanner';
import { AsciiRoom } from './puzzles/AsciiRoom';
import { BinaryRoom } from './puzzles/BinaryRoom';
import { CipherRoom } from './puzzles/CipherRoom';
import { CompressionRoom } from './puzzles/CompressionRoom';
import { PixelRgbRoom } from './puzzles/PixelRgbRoom';

interface PlayViewProps {
  session: GameSession;
  onUnlockRoom: (roomId: RoomId) => void;
  onWrongAttempt: (roomId: RoomId) => void;
  onConsumeHint: (roomId: RoomId) => boolean;
  onGoToRoom: (roomId: RoomId) => void;
  onFinishEscape: () => void;
  onContinueOvertime: () => void;
  onResetAll: () => void;
}

export function PlayView({
  session,
  onUnlockRoom,
  onWrongAttempt,
  onConsumeHint,
  onGoToRoom,
  onFinishEscape,
  onContinueOvertime,
  onResetAll,
}: PlayViewProps) {
  const [confirmingHint, setConfirmingHint] = useState(false);

  const room = getRoomById(session.currentRoom);
  const isUnlocked = session.unlockedRooms.includes(room.id);
  const isHintRevealed = session.revealedHintRooms.includes(room.id);
  const allRoomsUnlocked = session.unlockedRooms.length === 5;
  const attempts = session.roomAttempts[room.id] ?? 0;

  const handleRequestHint = () => {
    if (isHintRevealed) return;
    if (session.hintsRemaining <= 0) return;
    setConfirmingHint(true);
  };

  const handleConfirmHint = () => {
    onConsumeHint(room.id);
    setConfirmingHint(false);
  };

  const renderPuzzleWorkbench = () => {
    const commonProps = {
      isUnlocked,
      soundEnabled: session.soundEnabled,
      onSolve: () => onUnlockRoom(room.id),
      onWrongAttempt: () => onWrongAttempt(room.id),
    };

    switch (room.id) {
      case 1:
        return <BinaryRoom key="room-1" {...commonProps} />;
      case 2:
        return <AsciiRoom key="room-2" {...commonProps} />;
      case 3:
        return <PixelRgbRoom key="room-3" {...commonProps} />;
      case 4:
        return <CompressionRoom key="room-4" {...commonProps} />;
      case 5:
        return <CipherRoom key="room-5" {...commonProps} />;
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-6 md:py-8">
      {/* Paused Banner */}
      {session.isPaused && session.phase === 'PLAYING' && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-sm text-amber-200">
          <PauseCircle className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <span>교사용 제어에 의해 타이머가 일시정지되어 있습니다. 안내를 들은 뒤 계속 진행하세요.</span>
        </div>
      )}

      {/* Room Title Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            <span className="font-mono-num text-sky-400">구역 {room.code} / 05</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{room.topic}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{room.standardCode}</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50 md:text-3xl">{room.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          {room.id > 1 && (
            <button
              type="button"
              onClick={() => {
                setConfirmingHint(false);
                onGoToRoom((room.id - 1) as RoomId);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-[#131C31] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>이전 방</span>
            </button>
          )}
          {isUnlocked && room.id < 5 && (
            <button
              type="button"
              onClick={() => {
                setConfirmingHint(false);
                onGoToRoom((room.id + 1) as RoomId);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <span>다음 연구실로</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {allRoomsUnlocked && (
            <button
              type="button"
              onClick={onFinishEscape}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>탈출 인증서 보기</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Zone Split Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Interactive Puzzle Workbench */}
        <div className="animate-fade-in lg:col-span-7 xl:col-span-8">{renderPuzzleWorkbench()}</div>

        {/* Right 5 Cols: Room Briefing, Hint Panel, Concept Summary */}
        <aside className="space-y-6 lg:col-span-5 xl:col-span-4">
          {/* Room Scene & Mission Briefing */}
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#131C31]">
            <RoomBanner
              src={room.image}
              alt={room.imageAlt}
              title={room.title}
              className="aspect-[16/9] w-full"
              overlayContent={
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{room.shortTitle}</span>
                  <span className={`font-semibold ${isUnlocked ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {isUnlocked ? '잠금 해제됨' : '보안 잠금 중'}
                  </span>
                </div>
              }
            />
            <div className="space-y-4 p-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">현장 상황 브리핑</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{room.storyBrief}</p>
              </div>
              <div className="border-t border-slate-800/80 pt-4">
                <p className="text-xs font-medium text-sky-400">해제 목표</p>
                <p className="mt-1 text-sm text-slate-200">{room.missionSummary}</p>
              </div>
              {attempts > 0 && !isUnlocked && (
                <p className="font-mono-num text-xs text-slate-400">현재 구역 오답 시도: {attempts}회</p>
              )}
            </div>
          </section>

          {/* Unlocked Concept Summary & Progression CTA */}
          {isUnlocked && (
            <section className="animate-fade-in rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-5">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="text-base font-bold">구역 {room.code} 통과 · 핵심 개념 정리</h2>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-100">{room.conceptTitle}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{room.conceptSummary}</p>

              <div className="mt-5">
                {room.id < 5 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingHint(false);
                      onGoToRoom((room.id + 1) as RoomId);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                  >
                    <span>제{room.id + 1}연구실로 이동</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onFinishEscape}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                  >
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>탈출 인증서 발급받기</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Group Hint Panel (3 shared hints) */}
          <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-100">모둠 힌트 단말기</h2>
              </div>
              <span className="font-mono-num text-xs font-semibold text-amber-300">
                남은 힌트 {session.hintsRemaining}/{MAX_HINTS}
              </span>
            </div>

            {isHintRevealed ? (
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="text-xs font-semibold text-amber-300">구역 {room.code} 공개된 힌트</p>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-100">{room.hint}</p>
              </div>
            ) : confirmingHint ? (
              <div className="mt-3 space-y-3 rounded-xl border border-amber-500/40 bg-[#0B1120] p-4">
                <p className="text-sm text-slate-200">
                  모둠 힌트 1회를 사용하여 제{room.id}연구실의 풀이 힌트를 열까요?
                  <span className="mt-1 block text-xs text-slate-400">
                    사용 후 남은 힌트: {Math.max(0, session.hintsRemaining - 1)}/{MAX_HINTS}회
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmHint}
                    className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                  >
                    힌트 열기
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingHint(false)}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-500"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-slate-400">
                  막히는 부분이 있다면 모둠원들과 상의한 뒤 힌트를 열어보세요. 이미 연 방의 힌트는 추가 차감 없이 유지됩니다.
                </p>
                <button
                  type="button"
                  disabled={session.hintsRemaining <= 0}
                  onClick={handleRequestHint}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-200 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-900/50 disabled:text-slate-500"
                >
                  {session.hintsRemaining > 0 ? (
                    <>
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>이 방 힌트 보기 (1회 차감)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>모둠 힌트를 모두 사용했습니다</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Curriculum Standard Reference */}
          <section className="rounded-2xl border border-slate-800/80 bg-[#0F172A] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>연계 교육과정 성취기준 · {room.standardCode}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{room.standardText}</p>
          </section>
        </aside>
      </div>

      {/* Time Over Modal */}
      {session.phase === 'TIME_OVER' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="time-over-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#131C31] p-6">
            <div className="flex items-center gap-3 text-amber-300">
              <Clock className="h-6 w-6 shrink-0" aria-hidden="true" />
              <h2 id="time-over-title" className="text-xl font-bold text-slate-50">
                제한 시간이 종료되었습니다
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              현재까지 <strong className="text-slate-100">5개 중 {session.unlockedRooms.length}개 연구실</strong>을 통과했습니다. 남은 퍼즐을 끝까지 풀어 개념을 완성하려면 연장 모드로 이어서 진행할 수 있습니다.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onContinueOvertime}
                className="flex-1 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
              >
                연장 모드로 계속 풀기
              </button>
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>처음으로</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
