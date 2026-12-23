import { useState } from 'react';
import { CertificateView } from './components/CertificateView';
import { LobbyView } from './components/LobbyView';
import { PlayView } from './components/PlayView';
import { TeacherModal } from './components/TeacherModal';
import { TopBar } from './components/TopBar';
import { useEscapeGame } from './hooks/useEscapeGame';

export default function App() {
  const {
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
  } = useEscapeGame();

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        session={session}
        remainingSeconds={remainingSeconds}
        onGoHome={returnToLobby}
        onSelectRoom={(roomId) => goToRoom(roomId, false)}
        onToggleSound={toggleSound}
        onOpenTeacher={() => setTeacherModalOpen(true)}
      />

      <div className="flex-1">
        {session.phase === 'LOBBY' && (
          <LobbyView
            session={session}
            hasSavedProgress={hasSavedProgress}
            onStartGame={startNewGame}
            onResumeGame={resumeSavedGame}
            onResetSaved={resetAll}
          />
        )}

        {(session.phase === 'PLAYING' || session.phase === 'TIME_OVER') && (
          <PlayView
            session={session}
            onUnlockRoom={unlockRoom}
            onWrongAttempt={recordWrongAttempt}
            onConsumeHint={consumeHint}
            onGoToRoom={(roomId) => goToRoom(roomId, false)}
            onFinishEscape={finishEscape}
            onContinueOvertime={continueInOvertime}
            onResetAll={resetAll}
          />
        )}

        {session.phase === 'ESCAPED' && (
          <CertificateView
            payload={certificatePayload}
            onReviewRooms={(roomId) => goToRoom(roomId, false)}
            onRestart={resetAll}
          />
        )}
      </div>

      <footer className="no-print mt-12 border-t border-slate-800/70 py-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-6 text-xs text-slate-500">
          <span>중앙 정보연구소 탈출 · 고등학교 1학년 정보 [자료와 정보] 수업용 방탈출 웹앱</span>
          <span>정적 웹 클라이언트 · 진행 상태 자동 저장</span>
        </div>
      </footer>

      <TeacherModal
        isOpen={teacherModalOpen}
        session={session}
        onClose={() => setTeacherModalOpen(false)}
        onTogglePause={togglePause}
        onAddBonusMinutes={addBonusMinutes}
        onJumpToRoom={(roomId) => goToRoom(roomId, true)}
        onUnlockRoom={unlockRoom}
        onResetAll={resetAll}
      />
    </div>
  );
}
