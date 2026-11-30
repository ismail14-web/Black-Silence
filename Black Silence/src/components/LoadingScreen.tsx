import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onFinish: () => void;
}

export function LoadingScreen({ onFinish }: LoadingScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      onFinish();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1750);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 2300);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-label="Loading Black Silence Co."
      className={`fixed inset-0 z-[100] bg-[#120A07] text-[#FAF7F2] flex flex-col items-center justify-center px-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(56% 50% at 50% 45%, rgba(61, 110, 67, 0.34) 0%, transparent 72%), radial-gradient(75% 65% at 50% 80%, rgba(148, 88, 38, 0.22) 0%, transparent 70%)',
      }}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Animated Matcha & Cloud Foam Cup Illustration */}
        <div className="relative w-36 h-48 sm:w-40 sm:h-52 flex items-center justify-center">
          <svg
            viewBox="0 0 180 230"
            className="w-full h-full drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="bs-cup-interior">
                <path d="M36 52 L144 52 L127 204 C126 210 120 214 114 214 L66 214 C60 214 54 210 53 204 Z" />
              </clipPath>
              <linearGradient id="bs-matcha-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8CC475" />
                <stop offset="50%" stopColor="#4D8852" />
                <stop offset="100%" stopColor="#244B2B" />
              </linearGradient>
              <linearGradient id="bs-foam-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#EFE8DC" />
              </linearGradient>
            </defs>

            {/* Cup Liquid Fill Interior */}
            <g clipPath="url(#bs-cup-interior)">
              <rect x="30" y="45" width="120" height="175" fill="rgba(250,247,242,0.06)" />

              {/* Rising Matcha Liquid */}
              <g className="animate-liquid-fill">
                <g className="animate-wave-shift">
                  <path
                    d="M20 72 Q55 60 90 72 T160 72 T230 72 L230 225 L20 225 Z"
                    fill="url(#bs-matcha-grad)"
                  />
                </g>

                {/* Translucent Ice Cubes */}
                <rect
                  x="56"
                  y="92"
                  width="24"
                  height="24"
                  rx="5"
                  transform="rotate(-12 68 104)"
                  fill="rgba(255,255,255,0.22)"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.2"
                />
                <rect
                  x="96"
                  y="86"
                  width="26"
                  height="26"
                  rx="5"
                  transform="rotate(14 109 99)"
                  fill="rgba(255,255,255,0.18)"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="1.2"
                />
                <rect
                  x="76"
                  y="114"
                  width="22"
                  height="22"
                  rx="4"
                  transform="rotate(6 87 125)"
                  fill="rgba(255,255,255,0.16)"
                />
              </g>

              {/* Salted Cloud Foam Top Layer */}
              <g className="animate-foam-rise">
                <path
                  d="M32 48 L148 48 L148 76 Q118 84 90 75 Q62 67 32 76 Z"
                  fill="url(#bs-foam-grad)"
                />
              </g>
            </g>

            {/* Whipped Foam Crest Above Rim */}
            <g className="animate-foam-rise">
              <path
                d="M44 50 C48 34 68 32 82 36 C92 22 114 26 118 38 C130 36 138 42 138 50 Z"
                fill="url(#bs-foam-grad)"
              />
            </g>

            {/* Clear Cup Silhouette & Rim */}
            <path
              d="M34 50 L146 50 L128 205 C127 212 121 216 114 216 L66 216 C59 216 53 212 52 205 Z"
              fill="none"
              stroke="rgba(250,247,242,0.55)"
              strokeWidth="2.4"
            />
            <rect
              x="28"
              y="45"
              width="124"
              height="7"
              rx="3.5"
              fill="rgba(250,247,242,0.85)"
            />

            {/* Signature Circular Black Silence Sticker */}
            <circle cx="90" cy="148" r="24" fill="#FAF7F2" />
            <text
              x="90"
              y="148"
              textAnchor="middle"
              fill="#120A07"
              style={{ fontFamily: 'Pacifico, cursive', fontSize: '14px' }}
            >
              Black
            </text>
            <text
              x="90"
              y="160"
              textAnchor="middle"
              fill="#120A07"
              style={{ fontFamily: 'Alata, sans-serif', fontSize: '6.5px', letterSpacing: '1.6px' }}
            >
              SILENCE
            </text>
          </svg>
        </div>

        {/* Brand Typography & Subtitle */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-baseline gap-2.5">
            <span className="font-display text-[36px] sm:text-[42px] leading-none text-[#FAF7F2]">
              Black
            </span>
            <span className="font-headline text-[16px] sm:text-[18px] uppercase tracking-[0.26em] text-[#EFE3A4]">
              SILENCE
            </span>
          </div>
          <p className="font-label text-[11px] uppercase tracking-[0.22em] text-[#D6C2BC]/85">
            Layering matcha, espresso &amp; cloud foam
          </p>
        </div>
      </div>
    </div>
  );
}
