import { useState } from 'react';
import { AlertCircle, CheckCircle2, Minus, Plus } from 'lucide-react';
import { playClickSound } from '../../utils/sound';
import type { PuzzleRoomProps } from './BinaryRoom';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const CIPHERTEXT = 'HVFDSH';

function decryptCaesar(text: string, shift: number): string {
  return text
    .split('')
    .map((ch) => {
      const idx = ALPHABET.indexOf(ch);
      if (idx === -1) return ch;
      const decodedIdx = (idx - shift + 26) % 26;
      return ALPHABET[decodedIdx];
    })
    .join('');
}

const CRYPTO_OPTIONS = [
  {
    id: 'symmetric',
    title: '대칭키 암호화 (비밀키 방식)',
    desc: '암호화와 복호화에 동일한 하나의 비밀키를 공유하여 사용합니다.',
  },
  {
    id: 'public_key',
    title: '공개키 암호화 (비대칭키 방식)',
    desc: '암호화용 공개키와 복호화용 개인키, 서로 다른 두 개의 키를 사용합니다.',
  },
  {
    id: 'rle',
    title: '런길이 부호화 (RLE)',
    desc: '연속된 같은 문자의 반복 횟수를 묶어 데이터 용량을 줄입니다.',
  },
] as const;

export function CipherRoom({ isUnlocked, soundEnabled, onSolve, onWrongAttempt }: PuzzleRoomProps) {
  const [shift, setShift] = useState<number>(isUnlocked ? 3 : 0);
  const [plainCommand, setPlainCommand] = useState(isUnlocked ? 'ESCAPE' : '');
  const [selectedCrypto, setSelectedCrypto] = useState<string>(isUnlocked ? 'public_key' : '');
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);

  const decryptedPreview = decryptCaesar(CIPHERTEXT, shift);

  const adjustShift = (delta: number) => {
    playClickSound(soundEnabled);
    setShift((prev) => (prev + delta + 26) % 26);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    const cleanCmd = plainCommand.trim().toUpperCase();

    if (!cleanCmd || !selectedCrypto) {
      setFeedback('복호화된 6글자 영문 명령어와 암호화 방식 보기를 모두 선택해 주세요.');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const okCmd = cleanCmd === 'ESCAPE';
    const okCrypto = selectedCrypto === 'public_key';

    if (okCmd && okCrypto) {
      setFeedback('');
      onSolve();
      return;
    }

    onWrongAttempt();
    if (!okCmd && !okCrypto) {
      setFeedback('카이사르 암호 이동 키(+3)와 공개키 암호화 개념을 모두 다시 확인해 보세요.');
    } else if (!okCmd) {
      setFeedback('암호화 방식 선택은 정확합니다! 이동 키를 3으로 맞추어 HVFDSH를 복호화해 보세요.');
    } else {
      setFeedback('명령어 복호화는 정확합니다! 서로 다른 두 키(공개키·개인키)를 사용하는 암호화 방식을 선택하세요.');
    }
    setShaking(true);
    window.setTimeout(() => setShaking(false), 300);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Caesar Cipher Wheel & Decoder */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-sky-400">체험 도구 · 카이사르 암호 원판</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              이동 키(Shift)를 조절해 암호문 <span className="font-mono-num text-sky-300">{CIPHERTEXT}</span>를 복호화하세요
            </h3>
          </div>
          <p className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-300">
            보안 로그 단서: 암호화 시 알파벳을 <strong className="font-mono-num text-amber-300">+3칸</strong> 이동
          </p>
        </div>

        <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
          {/* Concentric SVG Cipher Wheel */}
          <div className="flex justify-center md:col-span-5">
            <svg
              viewBox="0 0 260 260"
              className="h-56 w-56 select-none sm:h-64 sm:w-64"
              role="img"
              aria-label={`카이사르 암호 원판, 현재 이동 키 ${shift}`}
            >
              {/* Outer ring (Ciphertext) */}
              <circle cx="130" cy="130" r="120" fill="#0B1120" stroke="#334155" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="90" fill="#131C31" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="56" fill="#0B1120" stroke="#334155" strokeWidth="1.5" />

              {ALPHABET.map((letter, idx) => {
                const angle = (idx * 360) / 26 - 90;
                const rad = (angle * Math.PI) / 180;
                const x = 130 + 105 * Math.cos(rad);
                const y = 130 + 105 * Math.sin(rad);
                return (
                  <text
                    key={`outer-${letter}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {letter}
                  </text>
                );
              })}

              {/* Inner rotating ring (Plaintext shifted by +shift so outer H aligns with inner E at shift 3) */}
              <g
                style={{
                  transform: `rotate(${(shift * 360) / 26}deg)`,
                  transformOrigin: '130px 130px',
                  transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {ALPHABET.map((letter, idx) => {
                  const angle = (idx * 360) / 26 - 90;
                  const rad = (angle * Math.PI) / 180;
                  const x = 130 + 73 * Math.cos(rad);
                  const y = 130 + 73 * Math.sin(rad);
                  return (
                    <text
                      key={`inner-${letter}`}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#38BDF8"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      {letter}
                    </text>
                  );
                })}
              </g>

              {/* Center readout */}
              <text
                x="130"
                y="120"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="IBM Plex Sans KR, sans-serif"
              >
                이동 키
              </text>
              <text
                x="130"
                y="142"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="22"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {shift}
              </text>
            </svg>
          </div>

          {/* Shift Slider & Live Mapping */}
          <div className="space-y-4 md:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">복호화 이동 키 (Shift: 0~25)</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustShift(-1)}
                    aria-label="이동 키 1 감소"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-slate-200 hover:border-slate-500"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono-num w-8 text-center text-base font-bold text-sky-300">{shift}</span>
                  <button
                    type="button"
                    onClick={() => adjustShift(1)}
                    aria-label="이동 키 1 증가"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-slate-200 hover:border-slate-500"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                aria-label="카이사르 이동 키 슬라이더"
                className="mt-3 w-full cursor-pointer accent-sky-400"
              />
              <p className="mt-2 text-xs text-slate-400">
                현재 설정: 바깥 원(암호문) <span className="font-mono-num text-slate-200">{ALPHABET[shift]}</span> → 안쪽 원(평문){' '}
                <span className="font-mono-num text-sky-300">A</span>
              </p>
            </div>

            {/* Letter-by-letter live preview */}
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <p className="text-xs text-slate-400">실시간 복호화 변환표</p>
              <div className="mt-3 grid grid-cols-6 gap-2 text-center">
                {CIPHERTEXT.split('').map((cipherChar, idx) => (
                  <div key={`${cipherChar}-${idx}`} className="rounded-lg border border-slate-800 bg-[#131C31] py-2.5">
                    <p className="font-mono-num text-xs text-slate-400">{cipherChar}</p>
                    <p className="my-0.5 text-[10px] text-slate-600">↓</p>
                    <p className="font-mono-num text-base font-bold text-sky-300">{decryptedPreview[idx]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Answer Form */}
      <section className={`rounded-2xl border border-slate-800 bg-[#131C31] p-6 ${shaking ? 'animate-shake' : ''}`}>
        <h3 className="text-lg font-semibold text-slate-100">최종 탈출 게이트 인증</h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          <div>
            <label htmlFor="cipher-command" className="block text-sm font-medium text-slate-200">
              1. 복호화된 최종 해제 명령어 (영문 6글자)
            </label>
            <input
              id="cipher-command"
              type="text"
              disabled={isUnlocked}
              value={plainCommand}
              onChange={(e) => setPlainCommand(e.target.value)}
              placeholder="영문 6글자 입력"
              maxLength={10}
              className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm uppercase tracking-widest text-slate-100 placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
            />
          </div>

          <fieldset disabled={isUnlocked}>
            <legend className="text-sm font-medium text-slate-200">
              2. 암호화와 복호화에 서로 다른 키(공개키·개인키)를 사용하여 안전하게 통신하는 암호화 방식은?
            </legend>
            <div className="mt-2.5 space-y-2.5">
              {CRYPTO_OPTIONS.map((opt) => {
                const checked = selectedCrypto === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      checked
                        ? 'border-sky-400 bg-sky-500/15'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="crypto-type"
                      value={opt.id}
                      checked={checked}
                      onChange={() => {
                        playClickSound(soundEnabled);
                        setSelectedCrypto(opt.id);
                      }}
                      className="mt-1 h-4 w-4 accent-sky-400"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{opt.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {feedback && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          {isUnlocked ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>제5연구실 최종 게이트가 해제되었습니다! 오른쪽 패널에서 탈출 인증서를 발급받으세요.</span>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              최종 게이트 해제 확인
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
