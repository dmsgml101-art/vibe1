import { ROOMS } from '../data/rooms';
import { formatKoreanDuration, formatTimeMMSS } from '../hooks/useEscapeGame';
import type { CertificatePayload } from '../types/game';

export async function downloadCertificatePng(payload: CertificatePayload): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1800;
  const height = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Subtle radial glow at top-center
  const glow = ctx.createRadialGradient(width / 2, 180, 40, width / 2, 260, 760);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
  glow.addColorStop(0.55, 'rgba(16, 185, 129, 0.05)');
  glow.addColorStop(1, 'rgba(11, 17, 32, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer card surface
  const pad = 68;
  ctx.fillStyle = '#111A2E';
  ctx.fillRect(pad, pad, width - pad * 2, height - pad * 2);

  // Outer & Inner hairline frames
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 18, pad + 18, width - (pad + 18) * 2, height - (pad + 18) * 2);

  // Precision corner brackets
  const bLen = 42;
  const bOff = pad + 18;
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  const corners: [number, number, number, number][] = [
    [bOff, bOff, 1, 1],
    [width - bOff, bOff, -1, 1],
    [bOff, height - bOff, 1, -1],
    [width - bOff, height - bOff, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * bLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * bLen, cy);
    ctx.stroke();
  });

  // Top metadata line
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 22px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('고등학교 1학년 정보  ·  자료와 정보 단원 방탈출 활동', width / 2, 168);

  // Main certificate title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 66px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('중앙 정보연구소 탈출 인증서', width / 2, 258);

  // Subtitle
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 24px "Outfit", "IBM Plex Sans KR", sans-serif';
  ctx.fillText('CERTIFICATE OF COMPLETION · CENTRAL INFORMATICS LAB', width / 2, 308);

  // Hairline divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(260, 352);
  ctx.lineTo(width - 260, 352);
  ctx.stroke();

  // Team Name
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 22px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('탈출 완료 모둠', width / 2, 412);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 58px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(payload.teamName, width / 2, 486);

  // Members line
  const membersText =
    payload.members.length > 0 ? `모둠원: ${payload.members.join(' · ')}` : '모둠 협력 디지털 정보 탐구 완료';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 26px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(membersText, width / 2, 542);

  // Recognition prose
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 24px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(
    '위 모둠은 진법 변환, 문자 부호화, 비트맵·RGB 이미지, 무손실 데이터 압축, 암호화의',
    width / 2,
    608,
  );
  ctx.fillText(
    '5개 보안 연구실을 모두 통과하여 중앙 정보연구소 탈출에 성공하였음을 인증합니다.',
    width / 2,
    646,
  );

  // 3 Metrics Row
  const boxTop = 698;
  const boxHeight = 148;
  const boxGap = 32;
  const totalBoxWidth = width - 320;
  const boxWidth = (totalBoxWidth - boxGap * 2) / 3;
  const startX = 160;

  const remainingLabel =
    payload.timerMode === 'STOPWATCH'
      ? '스톱워치 모드'
      : payload.isOvertime
        ? '연장 완주'
        : formatTimeMMSS(payload.remainingSeconds ?? 0);

  const metrics = [
    {
      label: '총 소요 시간',
      value: formatKoreanDuration(payload.elapsedSeconds),
      accent: '#38BDF8',
    },
    {
      label: payload.timerMode === 'COUNTDOWN' ? '남은 시간' : '타이머 방식',
      value: remainingLabel,
      accent: '#10B981',
    },
    {
      label: '모둠 힌트 사용',
      value: `${payload.hintsUsed} / ${payload.totalHints}회`,
      accent: '#F59E0B',
    },
  ];

  metrics.forEach((metric, idx) => {
    const x = startX + idx * (boxWidth + boxGap);
    ctx.fillStyle = '#162138';
    ctx.fillRect(x, boxTop, boxWidth, boxHeight);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, boxTop, boxWidth, boxHeight);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 21px "IBM Plex Sans KR", sans-serif';
    ctx.fillText(metric.label, x + boxWidth / 2, boxTop + 52);

    ctx.fillStyle = metric.accent;
    ctx.font = '700 40px "JetBrains Mono", "IBM Plex Sans KR", monospace';
    ctx.fillText(metric.value, x + boxWidth / 2, boxTop + 110);
  });

  // 5 Cleared Rooms strip
  const roomsY = 910;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('통과한 5개 디지털 연구실', width / 2, roomsY - 12);

  const roomLine = ROOMS.map((r) => `${r.code}. ${r.shortTitle} 완료`).join('   ·   ');
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 21px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(roomLine, width / 2, roomsY + 28);

  // Bottom footer row: Date, Verification ID, Seal
  const footerY = 1042;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(160, 978);
  ctx.lineTo(width - 160, 978);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(`발급 일자  ${payload.completedDateLabel}`, 160, footerY);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText(`인증 번호  ${payload.certificateId}`, 160, footerY + 36);

  // Circular verification seal on bottom-right
  const sealX = width - 250;
  const sealY = 1036;
  ctx.save();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#10B981';
  ctx.font = '700 20px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('탈출 인증', sealX, sealY - 2);
  ctx.font = '600 13px "Outfit", sans-serif';
  ctx.fillText('VERIFIED', sealX, sealY + 20);
  ctx.restore();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 24px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('중앙 정보연구소 보안위원회', sealX - 80, footerY + 6);
  ctx.fillStyle = '#64748B';
  ctx.font = '400 18px "IBM Plex Sans KR", sans-serif';
  ctx.fillText('고1 정보 자료와 정보 수업 인증', sealX - 80, footerY + 38);

  const safeTeamName = payload.teamName.replace(/[^\w가-힣-]/g, '_') || '모둠';
  const link = document.createElement('a');
  link.download = `중앙정보연구소_탈출인증서_${safeTeamName}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
