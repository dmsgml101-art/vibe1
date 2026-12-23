import { useState } from 'react';
import { Award, Check, Download, Printer, RotateCcw, ArrowLeft } from 'lucide-react';
import { ROOMS } from '../data/rooms';
import { formatKoreanDuration, formatTimeMMSS } from '../hooks/useEscapeGame';
import type { CertificatePayload, RoomId } from '../types/game';
import { downloadCertificatePng } from '../utils/certificateCanvas';

interface CertificateViewProps {
  payload: CertificatePayload;
  onReviewRooms: (roomId: RoomId) => void;
  onRestart: () => void;
}

export function CertificateView({ payload, onReviewRooms, onRestart }: CertificateViewProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCertificatePng(payload);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const remainingText =
    payload.timerMode === 'STOPWATCH'
      ? '스톱워치 모드'
      : payload.isOvertime
        ? '연장 완주'
        : formatTimeMMSS(payload.remainingSeconds ?? 0);

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-8 md:px-6 md:py-12">
      {/* Top Action Bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-400">5개 연구실 모두 통과 완료</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-50 md:text-3xl">중앙 정보연구소 탈출에 성공했습니다</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
          >
            {downloaded ? <Check className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
            <span>{downloading ? '이미지 생성 중...' : downloaded ? 'PNG 저장 완료' : 'PNG 이미지 저장'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-[#131C31] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>인쇄하기</span>
          </button>
        </div>
      </div>

      {/* Rendered Official Certificate Card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#111A2E] p-6 md:p-12">
        {/* Inner architectural frame */}
        <div className="pointer-events-none absolute inset-3 rounded-xl border border-sky-400/20 md:inset-5" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold text-sky-400">
            고등학교 1학년 정보 · 자료와 정보 단원 방탈출 활동
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 md:text-5xl">
            중앙 정보연구소 탈출 인증서
          </h2>
          <p className="font-display mt-2 text-xs font-medium tracking-widest text-slate-400">
            CERTIFICATE OF COMPLETION · CENTRAL INFORMATICS LAB
          </p>

          <div className="mx-auto my-7 h-px w-full max-w-lg bg-slate-800" />

          <p className="text-xs font-medium text-slate-400">탈출 완료 모둠</p>
          <p className="mt-2 text-3xl font-bold text-slate-50 md:text-4xl">{payload.teamName}</p>
          <p className="mt-2.5 text-sm text-slate-300">
            {payload.members.length > 0
              ? `모둠원: ${payload.members.join(' · ')}`
              : '모둠 협력 디지털 정보 탐구 완료'}
          </p>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">
            위 모둠은 진법 변환, 문자 부호화, 비트맵·RGB 이미지, 무손실 데이터 압축, 암호화의 5개 보안 연구실을 모두 통과하여 중앙 정보연구소 탈출에 성공하였음을 인증합니다.
          </p>

          {/* 3 Stat Tiles */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#162138] p-5">
              <p className="text-xs text-slate-400">총 소요 시간</p>
              <p className="font-mono-num mt-2 text-2xl font-bold text-sky-300">
                {formatKoreanDuration(payload.elapsedSeconds)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#162138] p-5">
              <p className="text-xs text-slate-400">
                {payload.timerMode === 'COUNTDOWN' ? '남은 시간' : '타이머 방식'}
              </p>
              <p className="font-mono-num mt-2 text-2xl font-bold text-emerald-300">{remainingText}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#162138] p-5">
              <p className="text-xs text-slate-400">모둠 힌트 사용</p>
              <p className="font-mono-num mt-2 text-2xl font-bold text-amber-300">
                {payload.hintsUsed} / {payload.totalHints}회
              </p>
            </div>
          </div>

          {/* 5 Cleared Rooms Line */}
          <div className="mt-8 rounded-xl border border-slate-800/80 bg-[#0B1120]/70 px-4 py-4">
            <p className="text-xs text-slate-400">통과한 5개 디지털 연구실</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-200 md:text-sm">
              {ROOMS.map((room) => (
                <span key={room.id} className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>
                    {room.code}. {room.shortTitle}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Footer Verification */}
          <div className="mt-8 flex flex-col items-center justify-between gap-6 border-t border-slate-800 pt-6 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-xs text-slate-400">발급 일자 · {payload.completedDateLabel}</p>
              <p className="font-mono-num mt-1 text-xs text-slate-500">인증 번호 · {payload.certificateId}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-100">중앙 정보연구소 보안위원회</p>
                <p className="text-xs text-slate-400">고1 정보 자료와 정보 수업 인증</p>
              </div>
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-emerald-400/80 bg-emerald-500/10 text-emerald-300">
                <Award className="h-5 w-5" aria-hidden="true" />
                <span className="mt-0.5 text-[10px] font-bold">탈출 인증</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Secondary Controls */}
      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onReviewRooms(1)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#131C31] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>연구실 개념 다시 보기</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#131C31] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-rose-500/50 hover:text-rose-200"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>새 모둠으로 다시 시작</span>
        </button>
      </div>
    </main>
  );
}
