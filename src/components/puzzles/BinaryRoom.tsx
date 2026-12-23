import { useState } from 'react';
import { CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import { playClickSound } from '../../utils/sound';

export interface PuzzleRoomProps {
  isUnlocked: boolean;
  soundEnabled: boolean;
  onSolve: () => void;
  onWrongAttempt: () => void;
}

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

export function BinaryRoom({ isUnlocked, soundEnabled, onSolve, onWrongAttempt }: PuzzleRoomProps) {
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const [channelA, setChannelA] = useState(isUnlocked ? '42' : '');
  const [channelB, setChannelB] = useState(isUnlocked ? '65' : '');
  const [channelC, setChannelC] = useState(isUnlocked ? '31' : '');
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);

  const toggleBit = (index: number) => {
    playClickSound(soundEnabled);
    setBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
  };

  const resetBits = () => {
    playClickSound(soundEnabled);
    setBits([0, 0, 0, 0, 0, 0, 0, 0]);
  };

  const decimalValue = bits.reduce((acc, bit, idx) => acc + bit * BIT_WEIGHTS[idx], 0);
  const binaryString = bits.join('');
  const hexString = decimalValue.toString(16).toUpperCase().padStart(2, '0');
  const activeWeights = BIT_WEIGHTS.filter((_, idx) => bits[idx] === 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    const a = channelA.trim();
    const b = channelB.trim();
    const c = channelC.trim();

    if (!a || !b || !c) {
      setFeedback('세 개 채널(A, B, C)의 10진수 값을 모두 입력해 주세요.');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const okA = Number(a) === 42;
    const okB = Number(b) === 65;
    const okC = Number(c) === 31;

    if (okA && okB && okC) {
      setFeedback('');
      onSolve();
      return;
    }

    onWrongAttempt();
    const wrongList: string[] = [];
    if (!okA) wrongList.push('채널 A');
    if (!okB) wrongList.push('채널 B');
    if (!okC) wrongList.push('채널 C');
    setFeedback(`${wrongList.join(', ')}의 10진수 변환 값을 다시 확인해 보세요.`);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 300);
  };

  return (
    <div className="space-y-6">
      {/* Interactive 8-bit Switch Workbench */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-sky-400">체험 도구 · 8비트 진법 변환 패널</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              스위치를 켜고 끄며 2진수·10진수·16진수 관계를 확인하세요
            </h3>
          </div>
          <button
            type="button"
            onClick={resetBits}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>스위치 초기화</span>
          </button>
        </div>

        {/* 8 Toggle Switches */}
        <div className="mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
          {BIT_WEIGHTS.map((weight, idx) => {
            const isOn = bits[idx] === 1;
            return (
              <button
                key={weight}
                type="button"
                onClick={() => toggleBit(idx)}
                aria-pressed={isOn}
                className={`flex flex-col items-center justify-between rounded-xl border px-2 py-3.5 transition-all focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isOn
                    ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                    : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:border-slate-600'
                }`}
              >
                <span className="font-mono-num text-[11px] text-slate-400">{weight}</span>
                <span
                  className={`font-mono-num my-2 text-2xl font-bold ${
                    isOn ? 'text-sky-300' : 'text-slate-500'
                  }`}
                >
                  {isOn ? '1' : '0'}
                </span>
                <span className="text-[11px] font-medium">
                  {isOn ? '켜짐' : '꺼짐'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Readout Row */}
        <div className="mt-5 grid gap-3 border-t border-slate-800/80 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
            <p className="text-xs text-slate-400">2진수 (Binary)</p>
            <p className="font-mono-num mt-1.5 text-lg font-semibold tracking-wider text-slate-100">
              {binaryString.slice(0, 4)} {binaryString.slice(4)}
              <sub className="ml-0.5 text-xs text-slate-400">2</sub>
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
            <p className="text-xs text-slate-400">10진수 (Decimal)</p>
            <p className="font-mono-num mt-1.5 text-lg font-semibold text-sky-300">
              {decimalValue}
              <sub className="ml-0.5 text-xs text-slate-400">10</sub>
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
            <p className="text-xs text-slate-400">16진수 (Hex)</p>
            <p className="font-mono-num mt-1.5 text-lg font-semibold text-emerald-300">
              {hexString}
              <sub className="ml-0.5 text-xs text-slate-400">16</sub>
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <p className="font-mono-num">
            덧셈식:{' '}
            {activeWeights.length > 0 ? `${activeWeights.join(' + ')} = ${decimalValue}` : '켜진 스위치가 없습니다 (0)'}
          </p>
          <p className="font-mono-num text-slate-500">16진수 참고: A=10 · B=11 · C=12 · D=13 · E=14 · F=15</p>
        </div>
      </section>

      {/* Puzzle Clues & Submission */}
      <section className={`rounded-2xl border border-slate-800 bg-[#131C31] p-6 ${shaking ? 'animate-shake' : ''}`}>
        <div className="mb-5">
          <p className="text-xs font-medium text-slate-400">보안 로그 해독 과제</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-100">
            세 채널의 기록을 모두 10진수로 변환해 입력하세요
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">채널 A · 2진수</p>
              <p className="font-mono-num mt-1.5 text-lg font-bold tracking-wider text-sky-300">
                0010 1010<sub className="text-xs text-slate-400">2</sub>
              </p>
              <label htmlFor="ch-a" className="mt-3 block text-xs text-slate-400">
                10진수 변환값
              </label>
              <input
                id="ch-a"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={channelA}
                onChange={(e) => setChannelA(e.target.value)}
                placeholder="숫자 입력"
                className="font-mono-num mt-1.5 w-full rounded-lg border border-slate-700 bg-[#131C31] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">채널 B · 2진수</p>
              <p className="font-mono-num mt-1.5 text-lg font-bold tracking-wider text-sky-300">
                0100 0001<sub className="text-xs text-slate-400">2</sub>
              </p>
              <label htmlFor="ch-b" className="mt-3 block text-xs text-slate-400">
                10진수 변환값
              </label>
              <input
                id="ch-b"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={channelB}
                onChange={(e) => setChannelB(e.target.value)}
                placeholder="숫자 입력"
                className="font-mono-num mt-1.5 w-full rounded-lg border border-slate-700 bg-[#131C31] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">채널 C · 16진수</p>
              <p className="font-mono-num mt-1.5 text-lg font-bold tracking-wider text-emerald-300">
                1F<sub className="text-xs text-slate-400">16</sub>
              </p>
              <label htmlFor="ch-c" className="mt-3 block text-xs text-slate-400">
                10진수 변환값
              </label>
              <input
                id="ch-c"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={channelC}
                onChange={(e) => setChannelC(e.target.value)}
                placeholder="숫자 입력"
                className="font-mono-num mt-1.5 w-full rounded-lg border border-slate-700 bg-[#131C31] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          {isUnlocked ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>제1연구실 잠금이 해제되었습니다. (정답: 42 / 65 / 31)</span>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              정답 확인
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
