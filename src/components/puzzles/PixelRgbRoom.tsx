import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, RotateCcw } from 'lucide-react';
import { playClickSound } from '../../utils/sound';
import type { PuzzleRoomProps } from './BinaryRoom';

const TARGET_ROWS = ['11111', '00001', '11111', '00001', '11111'] as const;

function createEmptyGrid(): number[][] {
  return Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
}

function createSolvedGrid(): number[][] {
  return TARGET_ROWS.map((row) => row.split('').map(Number));
}

function toHex2(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .toUpperCase()
    .padStart(2, '0');
}

function describeRgbColor(r: number, g: number, b: number): string {
  if (r === 255 && g === 255 && b === 0) return '노랑 (Yellow)';
  if (r === 255 && g === 0 && b === 0) return '빨강 (Red)';
  if (r === 0 && g === 255 && b === 0) return '초록 (Green)';
  if (r === 0 && g === 0 && b === 255) return '파랑 (Blue)';
  if (r === 0 && g === 255 && b === 255) return '청록 (Cyan)';
  if (r === 255 && g === 0 && b === 255) return '자홍 (Magenta)';
  if (r === 255 && g === 255 && b === 255) return '흰색 (White)';
  if (r === 0 && g === 0 && b === 0) return '검정 (Black)';
  return '혼합 색상';
}

export function PixelRgbRoom({ isUnlocked, soundEnabled, onSolve, onWrongAttempt }: PuzzleRoomProps) {
  const [grid, setGrid] = useState<number[][]>(() => (isUnlocked ? createSolvedGrid() : createEmptyGrid()));
  const [red, setRed] = useState<number>(isUnlocked ? 255 : 0);
  const [green, setGreen] = useState<number>(isUnlocked ? 255 : 0);
  const [blue, setBlue] = useState<number>(0);

  const [digitAnswer, setDigitAnswer] = useState(isUnlocked ? '3' : '');
  const [hexAnswer, setHexAnswer] = useState(isUnlocked ? '#FFFF00' : '');
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);

  const toggleCell = (r: number, c: number) => {
    playClickSound(soundEnabled);
    setGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row)),
    );
  };

  const resetGrid = () => {
    playClickSound(soundEnabled);
    setGrid(createEmptyGrid());
  };

  const rowMatches = grid.map((row, idx) => row.join('') === TARGET_ROWS[idx]);
  const allRowsMatch = rowMatches.every(Boolean);
  const currentHex = `#${toHex2(red)}${toHex2(green)}${toHex2(blue)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    const cleanDigit = digitAnswer.trim();
    const cleanHex = hexAnswer.trim().toUpperCase().replace(/^#/, '');

    if (!cleanDigit || !cleanHex) {
      setFeedback('비트맵에서 복원한 숫자와 RGB(255, 255, 0)의 16진수 색상 코드를 모두 입력해 주세요.');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const okDigit = cleanDigit === '3';
    const okHex = cleanHex === 'FFFF00';

    if (okDigit && okHex) {
      setFeedback('');
      onSolve();
      return;
    }

    onWrongAttempt();
    if (!okDigit && !okHex) {
      setFeedback('5×5 픽셀 격자 복원 숫자와 RGB 16진수 색상 코드를 모두 다시 확인해 보세요.');
    } else if (!okDigit) {
      setFeedback('5×5 격자에서 각 행의 이진 코드(1은 켜짐, 0은 꺼짐)대로 눌러 나타나는 숫자를 읽어보세요.');
    } else {
      setFeedback('비트맵 숫자는 맞습니다! RGB 슬라이더를 (255, 255, 0)으로 맞춰 16진수 6자리 코드를 확인해 보세요.');
    }
    setShaking(true);
    window.setTimeout(() => setShaking(false), 300);
  };

  return (
    <div className="space-y-6">
      {/* Interactive 5x5 Bitmap & RGB Mixer */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Part A: 5x5 Bitmap Editor */}
        <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-sky-400">도구 A · 5×5 흑백 비트맵</p>
              <h3 className="mt-0.5 text-base font-semibold text-slate-100">행별 이진 코드대로 픽셀을 켜세요</h3>
            </div>
            <button
              type="button"
              onClick={resetGrid}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {TARGET_ROWS.map((targetRow, rIdx) => {
              const matched = rowMatches[rIdx];
              return (
                <div key={`row-${rIdx}`} className="flex items-center gap-3">
                  <div className="w-20 shrink-0 text-right">
                    <span className="font-mono-num text-xs font-semibold tracking-wider text-slate-300">
                      {targetRow}
                    </span>
                  </div>
                  <div className="grid flex-1 grid-cols-5 gap-1.5">
                    {grid[rIdx].map((cell, cIdx) => (
                      <button
                        key={`cell-${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => toggleCell(rIdx, cIdx)}
                        aria-label={`${rIdx + 1}행 ${cIdx + 1}열 픽셀 ${cell === 1 ? '켜짐' : '꺼짐'}`}
                        aria-pressed={cell === 1}
                        className={`aspect-square min-h-[40px] rounded-lg border font-mono-num text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          cell === 1
                            ? 'border-sky-300 bg-sky-300 text-slate-950'
                            : 'border-slate-700/80 bg-[#0B1120] text-slate-600 hover:border-slate-500'
                        }`}
                      >
                        {cell}
                      </button>
                    ))}
                  </div>
                  <div className="w-14 shrink-0 text-xs">
                    {matched ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>일치</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">대기</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-400">
            {allRowsMatch
              ? '모든 행 데이터가 일치합니다! 격자에 나타난 숫자를 아래에 입력하세요.'
              : '픽셀을 클릭하면 0(꺼짐)과 1(켜짐)이 전환됩니다.'}
          </p>
        </section>

        {/* Part B: RGB Additive Light Mixer */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#131C31] p-5">
          <div>
            <p className="text-xs font-medium text-sky-400">도구 B · RGB 빛의 삼원색 조합기</p>
            <h3 className="mt-0.5 text-base font-semibold text-slate-100">
              RGB(255, 255, 0)의 색상과 16진수 코드를 확인하세요
            </h3>

            {/* Live Swatch */}
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <div
                className="h-16 w-16 shrink-0 rounded-xl border border-slate-700"
                style={{ backgroundColor: currentHex }}
                aria-label={`현재 혼합 색상 ${currentHex}`}
              />
              <div className="min-w-0">
                <p className="text-xs text-slate-400">현재 혼합 결과 · {describeRgbColor(red, green, blue)}</p>
                <p className="font-mono-num mt-1 text-xl font-bold text-slate-100">{currentHex}</p>
                <p className="font-mono-num text-xs text-slate-400">
                  RGB({red}, {green}, {blue})
                </p>
              </div>
            </div>

            {/* Sliders */}
            <div className="mt-4 space-y-3.5">
              {[
                { label: 'R (빨강)', value: red, setValue: setRed, accent: 'accent-rose-500', text: 'text-rose-300' },
                { label: 'G (초록)', value: green, setValue: setGreen, accent: 'accent-emerald-500', text: 'text-emerald-300' },
                { label: 'B (파랑)', value: blue, setValue: setBlue, accent: 'accent-sky-500', text: 'text-sky-300' },
              ].map((ch) => (
                <div key={ch.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-medium ${ch.text}`}>{ch.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-slate-200">
                        {ch.value} ({toHex2(ch.value)}₁₆)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound(soundEnabled);
                          ch.setValue(0);
                        }}
                        className="rounded border border-slate-700 bg-[#0B1120] px-1.5 py-0.5 font-mono-num text-[11px] text-slate-400 hover:text-slate-100"
                      >
                        0
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound(soundEnabled);
                          ch.setValue(255);
                        }}
                        className="rounded border border-slate-700 bg-[#0B1120] px-1.5 py-0.5 font-mono-num text-[11px] text-slate-400 hover:text-slate-100"
                      >
                        255
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={ch.value}
                    onChange={(e) => ch.setValue(Number(e.target.value))}
                    aria-label={`${ch.label} 밝기`}
                    className={`mt-1.5 w-full cursor-pointer ${ch.accent}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            참고: 각 색상 채널은 8비트(0~255, 16진수 00~FF)로 표현되어 총 24비트 컬러를 만듭니다.
          </p>
        </section>
      </div>

      {/* Submission Form */}
      <section className={`rounded-2xl border border-slate-800 bg-[#131C31] p-6 ${shaking ? 'animate-shake' : ''}`}>
        <h3 className="text-lg font-semibold text-slate-100">광학 인증 코드 입력</h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bitmap-digit" className="block text-sm font-medium text-slate-200">
                1. 5×5 비트맵에서 복원된 숫자
              </label>
              <input
                id="bitmap-digit"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={digitAnswer}
                onChange={(e) => setDigitAnswer(e.target.value)}
                placeholder="한 자리 숫자"
                maxLength={2}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="rgb-hex" className="block text-sm font-medium text-slate-200">
                2. RGB(255, 255, 0)의 16진수 색상 코드
              </label>
              <input
                id="rgb-hex"
                type="text"
                disabled={isUnlocked}
                value={hexAnswer}
                onChange={(e) => setHexAnswer(e.target.value)}
                placeholder="예: #FF0000"
                maxLength={7}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm uppercase text-slate-100 placeholder:normal-case placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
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
              <span>제3연구실 잠금이 해제되었습니다. (정답: 숫자 3 / #FFFF00)</span>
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
