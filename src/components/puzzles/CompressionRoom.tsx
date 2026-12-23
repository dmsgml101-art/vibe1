import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { playClickSound } from '../../utils/sound';
import type { PuzzleRoomProps } from './BinaryRoom';

function compressRle(input: string): string {
  if (!input) return '';
  let result = '';
  let count = 1;
  for (let i = 1; i <= input.length; i++) {
    if (input[i] === input[i - 1]) {
      count += 1;
    } else {
      result += `${input[i - 1]}${count}`;
      count = 1;
    }
  }
  return result;
}

const SANDBOX_PRESETS = ['AAABBBCC', 'WWWWBBWW', 'ABCDEF'];

export function CompressionRoom({ isUnlocked, soundEnabled, onSolve, onWrongAttempt }: PuzzleRoomProps) {
  const [sandboxText, setSandboxText] = useState('AAABBBCC');
  const [decodedLength, setDecodedLength] = useState(isUnlocked ? '10' : '');
  const [compressedCode, setCompressedCode] = useState(isUnlocked ? 'A5B2C4' : '');
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);

  const sanitizedSandbox = sandboxText.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 20);
  const isExamStringBlocked = sanitizedSandbox === 'AAAAABBCCCC';
  const rlePreview = isExamStringBlocked ? '' : compressRle(sanitizedSandbox);
  const ratio =
    sanitizedSandbox.length > 0 && !isExamStringBlocked
      ? Math.round(((sanitizedSandbox.length - rlePreview.length) / sanitizedSandbox.length) * 100)
      : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    const cleanLen = decodedLength.trim();
    const cleanRle = compressedCode.trim().toUpperCase().replace(/\s+/g, '');

    if (!cleanLen || !cleanRle) {
      setFeedback('원본 길이 숫자와 RLE 압축 결과를 모두 입력해 주세요.');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const okLen = Number(cleanLen) === 10;
    const okRle = cleanRle === 'A5B2C4';

    if (okLen && okRle) {
      setFeedback('');
      onSolve();
      return;
    }

    onWrongAttempt();
    if (cleanRle === '5A2B4C') {
      setFeedback('순서를 확인해 주세요! "개수+문자"가 아니라 "문자+개수" 형식(예: A5...)으로 입력해야 합니다.');
    } else if (!okLen && !okRle) {
      setFeedback('W4B2W3B1의 총 글자 수와 AAAAABBCCCC의 RLE 압축 형식을 모두 다시 확인해 보세요.');
    } else if (!okLen) {
      setFeedback('RLE 압축 결과는 정확합니다! W4B2W3B1에서 각 문자 뒤에 붙은 반복 횟수를 모두 더해 보세요.');
    } else {
      setFeedback('원본 길이는 정확합니다! AAAAABBCCCC에서 A, B, C가 연속으로 몇 번 나오는지 세어 문자+숫자로 적어보세요.');
    }
    setShaking(true);
    window.setTimeout(() => setShaking(false), 300);
  };

  return (
    <div className="space-y-6">
      {/* Interactive RLE Simulator */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-sky-400">체험 도구 · 런길이 부호화(RLE) 시뮬레이터</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              연속된 문자가 어떻게 무손실 압축되는지 직접 실험해 보세요
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SANDBOX_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSandboxText(preset);
                }}
                className={`font-mono-num rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                  sanitizedSandbox === preset
                    ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-[#0B1120] text-slate-300 hover:border-slate-500'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="rle-sandbox" className="block text-xs text-slate-400">
            실험용 영문 대문자 입력 (최대 20자)
          </label>
          <input
            id="rle-sandbox"
            type="text"
            value={sandboxText}
            onChange={(e) => setSandboxText(e.target.value)}
            maxLength={20}
            placeholder="예: AAABBBCC"
            className="font-mono-num mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-2.5 text-sm uppercase tracking-widest text-slate-100 focus:border-sky-400 focus:outline-none"
          />
        </div>

        {isExamStringBlocked ? (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            과제 문자열 <span className="font-mono-num font-semibold">AAAAABBCCCC</span>은 직접 규칙을 적용해 아래 답안란에 입력해 보세요!
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">원본 데이터 ({sanitizedSandbox.length}자)</p>
              <p className="font-mono-num mt-1.5 break-all text-base font-semibold text-slate-100">
                {sanitizedSandbox || '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">RLE 압축 결과 ({rlePreview.length}자)</p>
              <p className="font-mono-num mt-1.5 break-all text-base font-semibold text-sky-300">
                {rlePreview || '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">용량 절감률</p>
              <p
                className={`font-mono-num mt-1.5 text-base font-semibold ${
                  ratio > 0 ? 'text-emerald-300' : ratio < 0 ? 'text-amber-300' : 'text-slate-300'
                }`}
              >
                {ratio > 0 ? `${ratio}% 절감` : ratio < 0 ? `${Math.abs(ratio)}% 증가` : '변화 없음'}
              </p>
            </div>
          </div>
        )}

        {/* Visual Signal Block for W4B2W3B1 */}
        <div className="mt-5 border-t border-slate-800/80 pt-5">
          <p className="text-xs font-medium text-slate-300">저장고에서 수신된 RLE 신호 패킷</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {[
              { token: 'W4', desc: 'W × 4' },
              { token: 'B2', desc: 'B × 2' },
              { token: 'W3', desc: 'W × 3' },
              { token: 'B1', desc: 'B × 1' },
            ].map((item) => (
              <div key={item.token} className="rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-2.5">
                <p className="font-mono-num text-base font-bold text-sky-300">{item.token}</p>
                <p className="font-mono-num text-[11px] text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Answer Form */}
      <section className={`rounded-2xl border border-slate-800 bg-[#131C31] p-6 ${shaking ? 'animate-shake' : ''}`}>
        <h3 className="text-lg font-semibold text-slate-100">압축 해제 및 부호화 과제 입력</h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rle-length" className="block text-sm font-medium text-slate-200">
                1. <span className="font-mono-num text-sky-300">W4B2W3B1</span> 복원 시 전체 글자 수
              </label>
              <input
                id="rle-length"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={decodedLength}
                onChange={(e) => setDecodedLength(e.target.value)}
                placeholder="숫자 입력"
                maxLength={4}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="rle-encoded" className="block text-sm font-medium text-slate-200">
                2. <span className="font-mono-num text-emerald-300">AAAAABBCCCC</span>의 RLE 압축 결과
              </label>
              <input
                id="rle-encoded"
                type="text"
                disabled={isUnlocked}
                value={compressedCode}
                onChange={(e) => setCompressedCode(e.target.value)}
                placeholder="문자+개수 형식 (예: X3Y2)"
                maxLength={12}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm uppercase tracking-wider text-slate-100 placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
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
              <span>제4연구실 잠금이 해제되었습니다. (정답: 10글자 / A5B2C4)</span>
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
