import { useState } from 'react';
import { ArrowRight, Clock, HelpCircle, Award, RotateCcw, Play } from 'lucide-react';
import { HERO_LAB_IMAGE, MAX_HINTS, ROOMS } from '../data/rooms';
import { formatTimeMMSS } from '../hooks/useEscapeGame';
import type { GameSession, TimerMode } from '../types/game';
import { RoomBanner } from './RoomBanner';

interface LobbyViewProps {
  session: GameSession;
  hasSavedProgress: boolean;
  onStartGame: (teamName: string, members: string[], timerMode: TimerMode, durationMinutes: number) => void;
  onResumeGame: () => void;
  onResetSaved: () => void;
}

const TIME_PRESETS = [25, 35, 40, 45];

export function LobbyView({
  session,
  hasSavedProgress,
  onStartGame,
  onResumeGame,
  onResetSaved,
}: LobbyViewProps) {
  const [teamName, setTeamName] = useState(session.teamName || '');
  const [membersInput, setMembersInput] = useState(session.members.join(', '));
  const [timerMode, setTimerMode] = useState<TimerMode>(session.timerMode);
  const [durationMinutes, setDurationMinutes] = useState<number>(session.durationMinutes || 35);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTeam = teamName.trim();
    if (!trimmedTeam) {
      setErrorMsg('모둠명을 먼저 입력해 주세요. (예: 1반 3모둠)');
      return;
    }
    const members = membersInput
      .split(/[,\s/·]+/)
      .map((name) => name.trim())
      .filter(Boolean)
      .slice(0, 6);

    setErrorMsg('');
    onStartGame(trimmedTeam, members, timerMode, durationMinutes);
  };

  return (
    <main id="top" className="mx-auto max-w-[1200px] px-6 py-10 md:py-14">
      {/* Saved progress banner if returning mid-game */}
      {hasSavedProgress && (
        <section className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-sky-500/35 bg-[#131C31] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-sky-300">진행 중이던 탈출 기록이 저장되어 있습니다</p>
            <p className="mt-1 text-sm text-slate-300">
              {session.teamName} · 통과한 방 {session.unlockedRooms.length}/5 · 경과 시간{' '}
              <span className="font-mono-num">{formatTimeMMSS(session.elapsedSeconds)}</span> · 남은 힌트{' '}
              <span className="font-mono-num">{session.hintsRemaining}</span>회
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onResetSaved}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>기록 초기화</span>
            </button>
            <button
              type="button"
              onClick={onResumeGame}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>이어서 하기</span>
            </button>
          </div>
        </section>
      )}

      {/* Hero Split */}
      <section id="setup" className="grid items-stretch gap-8 lg:grid-cols-12">
        {/* Left Visual Briefing */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#131C31] lg:col-span-7">
          <RoomBanner
            src={HERO_LAB_IMAGE}
            alt="비상 봉쇄된 중앙 정보연구소 지하 복도와 보안 격벽"
            title="중앙 정보연구소 보안 구역"
            subtitle="5개 디지털 연구실 비상 봉쇄 상태"
            className="aspect-[16/10] w-full lg:flex-1"
            overlayContent={
              <div className="space-y-2">
                <p className="text-xs font-medium text-sky-300">
                  고등학교 1학년 정보 · 자료와 정보 단원 협력 활동
                </p>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-50 md:text-4xl">
                  봉쇄된 중앙 정보연구소에서 탈출하라
                </h1>
              </div>
            }
          />
          <div className="space-y-3 border-t border-slate-800/80 p-6">
            <p className="text-[15px] leading-relaxed text-slate-300">
              비상 보안 프로토콜이 가동되어 중앙 정보연구소의 5개 연구실이 모두 잠겼습니다. 모둠원들과 힘을 모아{' '}
              <strong className="font-semibold text-slate-100">
                진법 변환, 문자 부호화, 비트맵·RGB, 데이터 압축, 암호화
              </strong>{' '}
              퍼즐을 직접 조작해 해결하고, 제한 시간 안에 탈출 인증서를 발급받으세요.
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>5개 체험형 연구실</span>
              <span aria-hidden="true">·</span>
              <span>모둠별 힌트 {MAX_HINTS}회</span>
              <span aria-hidden="true">·</span>
              <span>자동 진행 저장</span>
              <span aria-hidden="true">·</span>
              <span>PNG 탈출 인증서 발급</span>
            </div>
          </div>
        </div>

        {/* Right Setup Form */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#131C31] p-6 md:p-8 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-sky-300">모둠 등록 및 수업 시간 설정</p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-50">탈출 작전 시작하기</h2>
            <p className="mt-2 text-sm text-slate-400">
              입력한 모둠명과 모둠원 이름은 탈출 성공 시 발급되는 공식 인증서에 그대로 기록됩니다.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="team-name" className="block text-sm font-medium text-slate-200">
                  모둠명 <span className="text-sky-400">*</span>
                </label>
                <input
                  id="team-name"
                  type="text"
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="예: 1학년 3반 2모둠"
                  maxLength={32}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                />
                {errorMsg && <p className="mt-1.5 text-xs font-medium text-rose-400">{errorMsg}</p>}
              </div>

              <div>
                <label htmlFor="team-members" className="block text-sm font-medium text-slate-200">
                  모둠원 이름 <span className="text-xs font-normal text-slate-400">(쉼표로 구분, 선택)</span>
                </label>
                <input
                  id="team-members"
                  type="text"
                  value={membersInput}
                  onChange={(e) => setMembersInput(e.target.value)}
                  placeholder="예: 김민준, 이서연, 박도윤, 최지우"
                  maxLength={80}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200">제한 시간 선택</span>
                  <span className="text-xs text-slate-400">50분 수업 기준 35분 권장</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3">
                  {TIME_PRESETS.map((min) => {
                    const active = timerMode === 'COUNTDOWN' && durationMinutes === min;
                    return (
                      <button
                        key={min}
                        type="button"
                        onClick={() => {
                          setTimerMode('COUNTDOWN');
                          setDurationMinutes(min);
                        }}
                        className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                            : 'border-slate-700/90 bg-[#0B1120] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <span className="font-mono-num">{min}</span>분
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setTimerMode('STOPWATCH')}
                    className={`col-span-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors sm:col-span-1 lg:col-span-2 ${
                      timerMode === 'STOPWATCH'
                        ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700/90 bg-[#0B1120] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    시간 제한 없음
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-base font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                <span>탈출 시작하기</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Classroom Rules Strip */}
      <section id="rules" className="mt-14 border-t border-slate-800/80 pt-10">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-100">수업 진행 규칙</h2>
          <p className="mt-1 text-sm text-slate-400">
            모둠원 각자가 워크벤치 조작, 단서 기록, 검산 역할을 나누면 훨씬 빠르게 해결할 수 있습니다.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-6">
            <Clock className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h3 className="mt-4 text-base font-semibold text-slate-100">제한 시간과 자동 저장</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              시작과 동시에 타이머가 작동하며 진행 상태는 기기에 자동 저장됩니다. 시간이 종료되어도 연장 모드로 끝까지 학습할 수 있습니다.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-6">
            <HelpCircle className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h3 className="mt-4 text-base font-semibold text-slate-100">모둠별 공용 힌트 3회</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              전체 5개 연구실에서 힌트를 최대 3번 사용할 수 있습니다. 한 번 열어본 방의 힌트는 횟수 차감 없이 언제든 다시 볼 수 있습니다.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-6">
            <Award className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <h3 className="mt-4 text-base font-semibold text-slate-100">PNG 탈출 인증서 발급</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              마지막 암호 보안실까지 해제하면 소요 시간과 모둠원이 담긴 인증서가 발급되며, PNG 파일로 저장하거나 바로 인쇄할 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      {/* 5 Rooms Curriculum Overview */}
      <section id="rooms" className="mt-14 border-t border-slate-800/80 pt-10">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-100">5개 연구실 탐험 구성</h2>
          <p className="mt-1 text-sm text-slate-400">
            고등학교 1학년 정보 「자료와 정보」 단원의 디지털 표현·압축·암호화 핵심 성취기준을 순서대로 다룹니다.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {ROOMS.map((room) => (
            <article
              key={room.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#131C31]"
            >
              <RoomBanner
                src={room.image}
                alt={room.imageAlt}
                title={room.shortTitle}
                className="aspect-[16/10] w-full"
              />
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-slate-400">
                  <span className="font-mono-num font-semibold text-sky-400">{room.code}</span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{room.standardCode}</span>
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-slate-100">{room.shortTitle}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{room.topic}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
