import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Unlock,
  X,
} from 'lucide-react';
import { ROOMS, TEACHER_PASSCODE } from '../data/rooms';
import type { GameSession, RoomId } from '../types/game';

interface TeacherModalProps {
  isOpen: boolean;
  session: GameSession;
  onClose: () => void;
  onTogglePause: () => void;
  onAddBonusMinutes: (minutes: number) => void;
  onJumpToRoom: (roomId: RoomId) => void;
  onUnlockRoom: (roomId: RoomId) => void;
  onResetAll: () => void;
}

export function TeacherModal({
  isOpen,
  session,
  onClose,
  onTogglePause,
  onAddBonusMinutes,
  onJumpToRoom,
  onUnlockRoom,
  onResetAll,
}: TeacherModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<'answers' | 'controls'>('answers');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === TEACHER_PASSCODE) {
      setAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('비밀번호가 일치하지 않습니다. 초기 비밀번호는 2025입니다.');
    }
  };

  const handleClose = () => {
    setConfirmReset(false);
    setPinError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#131C31]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 id="teacher-modal-title" className="text-lg font-bold text-slate-100">
              교사용 정답·해설 및 수업 제어
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="교사용 안내 창 닫기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0B1120] text-slate-300 hover:border-slate-500 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        {!authenticated ? (
          <div className="p-6 md:p-8">
            <div className="mx-auto max-w-sm">
              <p className="text-sm leading-relaxed text-slate-300">
                학생들이 정답을 미리 보지 않도록 비밀번호로 잠겨 있습니다. 교사용 비밀번호를 입력해 주세요.
              </p>
              <p className="mt-2 text-xs text-slate-400">
                초기 설정 비밀번호: <span className="font-mono-num font-semibold text-sky-300">{TEACHER_PASSCODE}</span>
              </p>

              <form onSubmit={handlePinSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="teacher-pin" className="block text-xs font-medium text-slate-300">
                    교사용 비밀번호
                  </label>
                  <input
                    id="teacher-pin"
                    type="password"
                    inputMode="numeric"
                    autoFocus
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    placeholder="4자리 숫자 입력"
                    className="font-mono-num mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-base tracking-widest text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                {pinError && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{pinError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
                >
                  교사용 패널 열기
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Segmented Tab Switch */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-3">
              <div className="flex items-center gap-1 rounded-lg bg-[#0B1120] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('answers')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'answers' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  5개 방 정답 및 해설
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('controls')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'controls' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  타이머·진행 제어
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAuthenticated(false)}
                className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
              >
                다시 잠그기
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {activeTab === 'answers' ? (
                <div className="space-y-4">
                  {ROOMS.map((room) => {
                    const cleared = session.unlockedRooms.includes(room.id);
                    return (
                      <article key={room.id} className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs text-slate-400">
                              <span className="font-mono-num text-sky-400">{room.code}</span> · {room.standardCode} ·{' '}
                              {room.topic}
                            </p>
                            <h3 className="mt-0.5 text-base font-semibold text-slate-100">{room.title}</h3>
                          </div>
                          <div className="flex items-center gap-2">
                            {cleared && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>통과함</span>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToRoom(room.id);
                                handleClose();
                              }}
                              className="rounded-lg border border-slate-700 bg-[#131C31] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400 hover:text-sky-300"
                            >
                              화면 시연 이동
                            </button>
                          </div>
                        </div>

                        <p className="font-mono-num mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-300">
                          정답: {room.teacherAnswer}
                        </p>

                        <ul className="mt-3 space-y-1 text-xs leading-relaxed text-slate-300">
                          {room.teacherExplanation.map((line, idx) => (
                            <li key={idx}>· {line}</li>
                          ))}
                        </ul>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Timer Controls */}
                  <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-5">
                    <h3 className="text-sm font-semibold text-slate-100">수업 타이머 제어</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      수업 중 전체 공지가 필요할 때 타이머를 잠시 멈추거나 제한 시간을 5분 늘릴 수 있습니다.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={session.phase !== 'PLAYING'}
                        onClick={onTogglePause}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#131C31] px-4 py-2.5 text-xs font-medium text-slate-100 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {session.isPaused ? (
                          <>
                            <Play className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                            <span>타이머 재개</span>
                          </>
                        ) : (
                          <>
                            <Pause className="h-4 w-4 text-amber-400" aria-hidden="true" />
                            <span>타이머 일시정지</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={session.timerMode === 'STOPWATCH'}
                        onClick={() => onAddBonusMinutes(5)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#131C31] px-4 py-2.5 text-xs font-medium text-slate-100 hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <PlusCircle className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>제한 시간 +5분 추가</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Unlock for Demo */}
                  <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-5">
                    <h3 className="text-sm font-semibold text-slate-100">현재 방 즉시 해제 (시연·보조용)</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      프로젝터 시연이나 특수 상황에서 현재 보고 있는 연구실(제{session.currentRoom}연구실)을 즉시 해제합니다.
                    </p>
                    <button
                      type="button"
                      disabled={session.phase !== 'PLAYING' || session.unlockedRooms.includes(session.currentRoom)}
                      onClick={() => {
                        onUnlockRoom(session.currentRoom);
                        handleClose();
                      }}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Unlock className="h-4 w-4" aria-hidden="true" />
                      <span>제{session.currentRoom}연구실 잠금 해제</span>
                    </button>
                  </div>

                  {/* Full Reset */}
                  <div className="rounded-xl border border-rose-500/30 bg-[#0B1120] p-5">
                    <h3 className="text-sm font-semibold text-slate-100">전체 세션 초기화</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      다음 학급 수업을 준비할 때 현재 기기에 저장된 모둠 기록과 진행 상태를 모두 지우고 시작 화면으로 돌아갑니다.
                    </p>
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>전체 기록 초기화</span>
                      </button>
                    ) : (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetAll();
                            handleClose();
                          }}
                          className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-400"
                        >
                          초기화 실행
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="rounded-lg border border-slate-700 bg-[#131C31] px-4 py-2 text-xs text-slate-300 hover:border-slate-500"
                        >
                          취소
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
