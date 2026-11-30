interface BrandMarkProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function BrandMark({ onClick, size = 'md' }: BrandMarkProps) {
  const circleDim = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';

  return (
    <a
      href="#hero-stage"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className="inline-flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current rounded-full shrink-0"
    >
      <div
        className={`${circleDim} rounded-full bg-white flex items-center justify-center border border-light-outline-variant shadow-sm shrink-0 overflow-hidden`}
      >
        <img
          src="/assets/aistudio/639523117_18017218046651551_5963969799594818747_n_4de82a43.jpg"
          alt="Black Silence Co. logo"
          className="w-full h-full object-contain scale-110"
        />
      </div>
      <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0">
        <span className="font-display text-[22px] leading-none font-normal">Black</span>
        <span className="font-headline text-[12px] tracking-[0.22em] uppercase opacity-90">
          SILENCE
        </span>
      </span>
    </a>
  );
}
