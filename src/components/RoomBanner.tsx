import { useState } from 'react';
import { Shield } from 'lucide-react';

interface RoomBannerProps {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  className?: string;
  overlayContent?: React.ReactNode;
}

export function RoomBanner({ src, alt, title, subtitle, className = '', overlayContent }: RoomBannerProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#111A2E] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.16), transparent 60%), linear-gradient(135deg, #0f172a 0%, #17233b 100%)',
          }}
        >
          <Shield className="h-9 w-9 text-sky-400/80" aria-hidden="true" />
          {title && <p className="text-sm font-semibold text-slate-200">{title}</p>}
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      )}

      {overlayContent && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-[#0B1120]/35 to-transparent" />
      )}
      {overlayContent && <div className="absolute inset-x-0 bottom-0 p-5">{overlayContent}</div>}
    </div>
  );
}
