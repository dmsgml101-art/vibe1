import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { playClickSound } from '../../utils/sound';
import type { PuzzleRoomProps } from './BinaryRoom';

const PACKETS = [
  { id: 1, binary: '01000100', weights: [64, 4] },
  { id: 2, binary: '01000001', weights: [64, 1] },
  { id: 3, binary: '01010100', weights: [64, 16, 4] },
  { id: 4, binary: '01000001', weights: [64, 1] },
] as const;

const ASCII_LETTERS = Array.from({ length: 26 }, (_, i) => ({
  code: 65 + i,
  char: String.fromCharCode(65 + i),
  binary: (65 + i).toString(2).padStart(8, '0'),
}));

const UTF8_SAMPLES = [
  { label: 'A', chars: [{ ch: 'A', bytes: 1, kind: '영문(ASCII)' }] },
  {
    label: 'BIT',
    chars: [
      { ch: 'B', bytes: 1, kind: '영문' },
      { ch: 'I', bytes: 1, kind: '영문' },
      { ch: 'T', bytes: 1, kind: '영문' },
    ],
  },
  {
    label: '한글',
    chars: [
      { ch: '한', bytes: 3, kind: '한글(UTF-8)' },
      { ch: '글', bytes: 3, kind: '한글(UTF-8)' },
    ],
  },
  {
    label: 'AI정보',
    chars: [
      { ch: 'A', bytes: 1, kind: '영문' },
      { ch: 'I', bytes: 1, kind: '영문' },
      { ch: '정', bytes: 3, kind: '한글' },
      { ch: '보', bytes: 3, kind: '한글' },
    ],
  },
];

export function AsciiRoom({ isUnlocked, soundEnabled, onSolve, onWrongAttempt }: PuzzleRoomProps) {
  const [selectedPacketIdx, setSelectedPacketIdx] = useState<number>(0);
  const [selectedAsciiCode, setSelectedAsciiCode] = useState<number>(65);
  const [sampleIdx, setSampleIdx] = useState<number>(2);

  const [keyword, setKeyword] = useState(isUnlocked ? 'DATA' : '');
  const [byteSize, setByteSize] = useState(isUnlocked ? '7' : '');
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);

  const activePacket = PACKETS[selectedPacketIdx];
  const activeAscii = ASCII_LETTERS.find((item) => item.code === selectedAsciiCode) ?? ASCII_LETTERS[0];
  const activeSample = UTF8_SAMPLES[sampleIdx];
  const sampleTotalBytes = activeSample.chars.reduce((sum, item) => sum + item.bytes, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    const normalizedWord = keyword.trim().toUpperCase();
    const normalizedBytes = byteSize.trim();

    if (!normalizedWord || !normalizedBytes) {
      setFeedback('해독한 영문 4글자 키워드와 UTF-8 바이트 크기를 모두 입력해 주세요.');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const okWord = normalizedWord === 'DATA';
    const okBytes = Number(normalizedBytes) === 7;

    if (okWord && okBytes) {
      setFeedback('');
      onSolve();
      return;
    }

    onWrongAttempt();
    if (!okWord && !okBytes) {
      setFeedback('아스키 해독 키워드와 UTF-8 바이트 계산을 모두 다시 점검해 보세요.');
    } else if (!okWord) {
      setFeedback('4바이트 이진 패킷의 10진수 값과 아스키 코드표를 다시 대조해 보세요.');
    } else {
      setFeedback('키워드는 정확합니다! UTF-8에서 한글(3바이트)과 영문(1바이트)의 합을 다시 계산해 보세요.');
    }
    setShaking(true);
    window.setTimeout(() => setShaking(false), 300);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Packet Inspector & ASCII Reference */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6">
        <p className="text-xs font-medium text-sky-400">체험 도구 · 4바이트 통신 패킷 & 아스키 코드표</p>
        <h3 className="mt-1 text-lg font-semibold text-slate-100">
          패킷을 눌러 10진수 값을 계산하고 아스키 코드표에서 문자를 찾으세요
        </h3>

        {/* 4 Packets */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PACKETS.map((packet, idx) => {
            const selected = idx === selectedPacketIdx;
            return (
              <button
                key={packet.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedPacketIdx(idx);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  selected
                    ? 'border-sky-400 bg-sky-500/15'
                    : 'border-slate-800 bg-[#0B1120] hover:border-slate-600'
                }`}
              >
                <p className="text-xs text-slate-400">패킷 {packet.id}</p>
                <p className="font-mono-num mt-1 text-sm font-semibold tracking-wider text-slate-100">
                  {packet.binary.slice(0, 4)} {packet.binary.slice(4)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Bit Breakdown of Selected Packet */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-[#0B1120] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>선택한 패킷 {activePacket.id} 비트 분해</span>
            <span className="font-mono-num text-sky-300">
              켜진 자리값: {activePacket.weights.join(' + ')} = ?
            </span>
          </div>
          <div className="mt-3 grid grid-cols-8 gap-1.5 text-center">
            {[128, 64, 32, 16, 8, 4, 2, 1].map((w, i) => {
              const bit = activePacket.binary[i];
              const isOn = bit === '1';
              return (
                <div
                  key={w}
                  className={`rounded-lg border py-2 ${
                    isOn ? 'border-sky-400/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 text-slate-500'
                  }`}
                >
                  <p className="font-mono-num text-[10px] text-slate-400">{w}</p>
                  <p className="font-mono-num mt-0.5 text-sm font-bold">{bit}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive ASCII Table A-Z */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-300">아스키코드 대문자 참고표 (A=65 ~ Z=90)</p>
            <p className="font-mono-num text-xs text-emerald-300">
              선택: {activeAscii.char} = {activeAscii.code} ({activeAscii.binary}₂)
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-6 gap-1.5 sm:grid-cols-9 md:grid-cols-13">
            {ASCII_LETTERS.map((item) => {
              const isSelected = item.code === selectedAsciiCode;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSelectedAsciiCode(item.code);
                  }}
                  className={`flex flex-col items-center rounded-lg border py-1.5 transition-colors ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="font-mono-num text-xs font-bold">{item.char}</span>
                  <span className="font-mono-num text-[10px] text-slate-400">{item.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* UTF-8 Byte Size Visualizer */}
        <div className="mt-6 border-t border-slate-800/80 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-sky-400">UTF-8 바이트 크기 실험</p>
              <p className="mt-0.5 text-xs text-slate-400">예시를 눌러 영문(1바이트)과 한글(3바이트)의 용량 차이를 비교하세요.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {UTF8_SAMPLES.map((sample, idx) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSampleIdx(idx);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    idx === sampleIdx
                      ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                      : 'border-slate-700 bg-[#0B1120] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  "{sample.label}"
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1120] p-4">
            <div className="flex flex-wrap items-center gap-2">
              {activeSample.chars.map((item, i) => (
                <div
                  key={`${item.ch}-${i}`}
                  className="rounded-lg border border-slate-700 bg-[#131C31] px-3 py-2 text-center"
                >
                  <p className="text-sm font-bold text-slate-100">{item.ch}</p>
                  <p className="font-mono-num text-[11px] text-sky-300">{item.bytes} Byte</p>
                </div>
              ))}
            </div>
            <p className="font-mono-num text-sm font-semibold text-emerald-300">
              합계: {sampleTotalBytes} 바이트
            </p>
          </div>
        </div>
      </section>

      {/* Answer Form */}
      <section className={`rounded-2xl border border-slate-800 bg-[#131C31] p-6 ${shaking ? 'animate-shake' : ''}`}>
        <h3 className="text-lg font-semibold text-slate-100">해독 결과 입력</h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ascii-word" className="block text-sm font-medium text-slate-200">
                1. 4바이트 패킷 영문 키워드 (4글자)
              </label>
              <input
                id="ascii-word"
                type="text"
                disabled={isUnlocked}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="예: CODE"
                maxLength={8}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm uppercase tracking-widest text-slate-100 placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="utf8-bytes" className="block text-sm font-medium text-slate-200">
                2. 문자열 <span className="font-mono-num text-sky-300">"정보A"</span>의 UTF-8 크기 (바이트)
              </label>
              <input
                id="utf8-bytes"
                type="text"
                inputMode="numeric"
                disabled={isUnlocked}
                value={byteSize}
                onChange={(e) => setByteSize(e.target.value)}
                placeholder="숫자만 입력 (예: 5)"
                maxLength={4}
                className="font-mono-num mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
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
              <span>제2연구실 잠금이 해제되었습니다. (정답: DATA / 7 바이트)</span>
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
