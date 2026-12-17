import { useState } from 'react';

interface BalloonDef {
  id: string;
  color: string;
  highlight: string;
  message: string;
  positionClass: string;
  delayClass: string;
}

const BALLOONS: BalloonDef[] = [
  {
    id: 'b1',
    color: '#8B5CF6',
    highlight: '#EDE9FE',
    message: '¡Borahae, Deysi! 💜',
    positionClass: 'top-12 left-2 sm:left-8 lg:left-14',
    delayClass: 'animate-float-slow',
  },
  {
    id: 'b2',
    color: '#F59E0B',
    highlight: '#FEF3C7',
    message: '¡Tu día Golden! ✨',
    positionClass: 'top-16 right-2 sm:right-10 lg:right-16',
    delayClass: 'animate-float-gentle',
  },
  {
    id: 'b3',
    color: '#A855F7',
    highlight: '#F3E8FF',
    message: 'Brilla como estrella ⭐',
    positionClass: 'bottom-24 left-4 sm:left-12 hidden md:block',
    delayClass: 'animate-float-gentle',
  },
  {
    id: 'b4',
    color: '#EC4899',
    highlight: '#FCE7F3',
    message: '¡A celebrar el domingo! 🐰',
    positionClass: 'bottom-20 right-4 sm:right-12 hidden md:block',
    delayClass: 'animate-float-slow',
  },
];

interface FloatingBalloonsProps {
  onPop: (xRatio: number, yRatio: number, message: string) => void;
}

export function FloatingBalloons({ onPop }: FloatingBalloonsProps) {
  const [poppedIds, setPoppedIds] = useState<string[]>([]);

  const handlePop = (id: string, message: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
    const yRatio = (rect.top + rect.height / 2) / window.innerHeight;

    setPoppedIds((prev) => [...prev, id]);
    onPop(xRatio, yRatio, message);

    window.setTimeout(() => {
      setPoppedIds((prev) => prev.filter((item) => item !== id));
    }, 3200);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="false">
      {BALLOONS.map((balloon) => {
        const isPopped = poppedIds.includes(balloon.id);
        return (
          <div
            key={balloon.id}
            className={`absolute ${balloon.positionClass} ${balloon.delayClass}`}
          >
            {isPopped ? (
              <div className="pointer-events-none rounded-2xl border border-[#DDD6FE] bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#6D28D9] shadow-sm animate-scene-enter">
                {balloon.message}
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => handlePop(balloon.id, balloon.message, e)}
                title="Toca este globo para reventarlo"
                aria-label={`Globo festivo: ${balloon.message}`}
                className="pointer-events-auto group relative flex min-h-[44px] min-w-[44px] items-center justify-center p-1 transition-transform duration-200 hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] cursor-pointer"
              >
                <svg
                  width="50"
                  height="72"
                  viewBox="0 0 54 78"
                  fill="none"
                  className="drop-shadow-sm transition-transform duration-200 group-hover:-translate-y-1"
                >
                  <path
                    d="M27 52 C27 60, 22 65, 28 76"
                    stroke="#CFC2DE"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <ellipse cx="27" cy="25" rx="20" ry="24" fill={balloon.color} />
                  <ellipse
                    cx="19"
                    cy="17"
                    rx="5"
                    ry="8"
                    transform="rotate(-18 19 17)"
                    fill={balloon.highlight}
                    opacity="0.72"
                  />
                  <polygon points="27,48 23,53 31,53" fill={balloon.color} />
                </svg>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
