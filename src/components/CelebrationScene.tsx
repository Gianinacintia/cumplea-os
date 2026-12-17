import { useState } from 'react';
import { ArrowRight, Flame, RotateCcw } from 'lucide-react';

interface CelebrationSceneProps {
  onContinueToLetter: () => void;
  onBack: () => void;
  onCandleWishComplete: () => void;
  onMiniBurst: (xRatio: number, yRatio: number) => void;
}

const BTS_MEMBERS = [
  {
    id: 'jk',
    name: 'Jungkook',
    img: './assets/aistudio/personaje_3_28c75252.webp',
    wish: '¡Feliz cumple, Deysi! Pide un deseo grande 🐰💜',
    delay: '0ms',
  },
  {
    id: 'jin',
    name: 'Jin',
    img: './assets/aistudio/personaje_1_ad3a4012.webp',
    wish: '¡Que te consientan muchísimo hoy! 🎂',
    delay: '120ms',
  },
  {
    id: 'jimin',
    name: 'Jimin',
    img: './assets/aistudio/personaje_2_e550e9f4.webp',
    wish: '¡Brilla siempre, Deysi! ✨',
    delay: '240ms',
  },
  {
    id: 'jhope',
    name: 'J-Hope',
    img: './assets/aistudio/personaje_4_69920438.webp',
    wish: '¡Pura alegría y buena vibra! 💛',
    delay: '80ms',
  },
  {
    id: 'rm',
    name: 'RM',
    img: './assets/aistudio/personaje_5_b3e3d61b.webp',
    wish: '¡Éxitos en todos tus proyectos! 🌱',
    delay: '180ms',
  },
  {
    id: 'v',
    name: 'V',
    img: './assets/aistudio/personaje_6_1022007c.webp',
    wish: '¡Borahae, Deysi! 💜',
    delay: '290ms',
  },
  {
    id: 'suga',
    name: 'Suga',
    img: './assets/aistudio/personaje_7_e563d4ac.webp',
    wish: '¡Sigue adelante con esa fuerza! ⭐',
    delay: '140ms',
  },
];

// 7 candles in Borahae Purple, Lavender, Golden & Rose shades (nod to BTS OT7)
const CANDLE_COLORS = [
  { body: '#7C3AED', stripe: '#EDE9FE' },
  { body: '#F59E0B', stripe: '#FEF3C7' },
  { body: '#A855F7', stripe: '#F3E8FF' },
  { body: '#EC4899', stripe: '#FCE7F3' },
  { body: '#8B5CF6', stripe: '#EDE9FE' },
  { body: '#FBBF24', stripe: '#FFFBEB' },
  { body: '#6D28D9', stripe: '#F3E8FF' },
];

export function CelebrationScene({
  onContinueToLetter,
  onBack,
  onCandleWishComplete,
  onMiniBurst,
}: CelebrationSceneProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
    true,
    true,
  ]);
  const [activeWish, setActiveWish] = useState<{ name: string; text: string } | null>(null);

  const remainingCandles = litCandles.filter(Boolean).length;
  const allBlownOut = remainingCandles === 0;

  const handleMemberTap = (
    member: (typeof BTS_MEMBERS)[number],
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onMiniBurst(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );
    setActiveWish({ name: member.name, text: member.wish });
  };

  const blowCandle = (index: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!litCandles[index]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onMiniBurst(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );

    setLitCandles((prev) => {
      const next = [...prev];
      next[index] = false;
      if (next.every((lit) => !lit)) {
        onCandleWishComplete();
      }
      return next;
    });
  };

  const blowAllCandles = () => {
    if (allBlownOut) return;
    setLitCandles([false, false, false, false, false, false, false]);
    onCandleWishComplete();
  };

  const relightCandles = () => {
    setLitCandles([true, true, true, true, true, true, true]);
  };

  return (
    <section
      aria-labelledby="celebration-heading"
      className="animate-scene-enter mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-10"
    >
      <div className="overflow-hidden rounded-3xl border border-[#E6D9F5] bg-white/95 p-5 shadow-[0_20px_50px_-24px_rgba(124,58,237,0.2)] sm:p-9">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wide text-[#6D28D9]">
            Paso 2 · Pide un deseo Golden ✨
          </p>
          <h1
            id="celebration-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#241634] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            ¡FELIZ CUMPLEAÑOS, DEYSI!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#544269] sm:text-base">
            Toca a los chicos para leer sus mensajes y sopla las 7 velitas de tu torta.
          </p>
        </div>

        {/* Interactive 7 BTS Party Hat Stickers Row */}
        <div className="mt-6 rounded-3xl border border-[#EFE6FA] bg-[#FCF9FF] px-3 py-4 sm:px-6">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
            {BTS_MEMBERS.map((member) => {
              const isSelected = activeWish?.name === member.name;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={(e) => handleMemberTap(member, e)}
                  aria-label={`${member.name}: tocar para ver saludo`}
                  className={`group flex min-h-[68px] flex-col items-center justify-center rounded-2xl p-1.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7C3AED] ${
                    isSelected
                      ? 'bg-[#F3E8FF] ring-2 ring-[#A855F7] scale-105'
                      : 'hover:bg-white hover:scale-105 active:scale-95'
                  }`}
                >
                  <img
                    src={member.img}
                    alt={`${member.name} con gorrito de cumpleaños`}
                    referrerPolicy="no-referrer"
                    style={{ animationDelay: member.delay }}
                    className="animate-float-gentle h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-sm"
                  />
                  <span className="mt-1 text-[11px] font-semibold text-[#544269]">
                    {member.name}
                  </span>
                </button>
              );
            })}
          </div>

          {activeWish && (
            <div
              role="status"
              className="animate-scene-enter mt-3 rounded-2xl border border-[#E9D5FF] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#5B21B6]"
            >
              <span className="font-bold">{activeWish.name}:</span> {activeWish.text}
            </div>
          )}
        </div>

        {/* Interactive Purple & Golden Birthday Cake with 7 Candles */}
        <div className="mx-auto mt-6 max-w-lg rounded-3xl border border-[#E9DDF8] bg-gradient-to-b from-[#FAF5FF] to-[#FEF9E7]/70 p-4 text-center sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#544269]">
            <span className="tabular-nums">
              {allBlownOut
                ? '¡Deseo pedido! Borahae 💜'
                : `Velitas encendidas: ${remainingCandles} de 7`}
            </span>
            {allBlownOut ? (
              <button
                type="button"
                onClick={relightCandles}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 font-semibold text-[#6D28D9] hover:bg-white/70 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a encender</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={blowAllCandles}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 font-semibold text-[#6D28D9] hover:bg-white/70 cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                <span>Soplar todas</span>
              </button>
            )}
          </div>

          {/* Interactive SVG cake */}
          <div className="relative mx-auto flex flex-col items-center pt-3">
            <div className="relative z-10 -mb-1.5 flex items-end justify-center gap-1.5 sm:gap-3">
              {CANDLE_COLORS.map((candle, idx) => {
                const isLit = litCandles[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => blowCandle(idx, e)}
                    aria-label={
                      isLit
                        ? `Velita ${idx + 1} encendida. Toca para soplar`
                        : `Velita ${idx + 1} apagada`
                    }
                    className="group relative flex min-h-[48px] min-w-[36px] sm:min-w-[40px] flex-col items-center justify-end rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] cursor-pointer"
                  >
                    <div className="relative flex h-7 w-4 sm:w-5 items-end justify-center">
                      {isLit ? (
                        <svg
                          viewBox="0 0 20 28"
                          className="animate-flame h-7 w-4 sm:w-5 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                          aria-hidden="true"
                        >
                          <path
                            d="M10 2 C15 9, 17 15, 16 20 C15 24, 13 26, 10 26 C7 26, 5 24, 4 20 C3 15, 5 9, 10 2 Z"
                            fill="#FBBF24"
                          />
                          <path
                            d="M10 10 C12.5 14, 13.5 18, 12.5 21 C12 23, 11 24, 10 24 C9 24, 8 23, 7.5 21 C6.5 18, 7.5 14, 10 10 Z"
                            fill="#FFFBEB"
                          />
                        </svg>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="animate-smoke-puff h-3 w-3 rounded-full bg-[#CBD5E1]/75 blur-[1px]"
                        />
                      )}
                    </div>
                    <div className="h-1.5 w-0.5 bg-[#475569]" />
                    <div
                      className="h-10 w-3 sm:w-3.5 rounded-t-sm shadow-xs transition-transform group-hover:scale-105"
                      style={{
                        background: `repeating-linear-gradient(135deg, ${candle.body}, ${candle.body} 4px, ${candle.stripe} 4px, ${candle.stripe} 8px)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <svg
              viewBox="0 0 300 120"
              className="w-full max-w-[275px]"
              aria-hidden="true"
            >
              <ellipse cx="150" cy="108" rx="134" ry="10" fill="#EAE0F5" />
              <rect x="34" y="48" width="232" height="58" rx="16" fill="#A78BFA" />
              <rect x="34" y="74" width="232" height="8" fill="#FDE68A" opacity="0.9" />
              <path
                d="M34 48 Q52 44 66 56 T100 54 T134 58 T168 53 T202 57 T236 52 L266 48 L266 36 Q266 26 256 26 L44 26 Q34 26 34 36 Z"
                fill="#F5F3FF"
              />
              <circle cx="70" cy="36" r="3" fill="#F59E0B" />
              <circle cx="110" cy="33" r="3" fill="#EC4899" />
              <circle cx="150" cy="38" r="3.5" fill="#F59E0B" />
              <circle cx="192" cy="34" r="3" fill="#7C3AED" />
              <circle cx="232" cy="37" r="3" fill="#F59E0B" />
            </svg>
          </div>

          {allBlownOut && (
            <p className="mt-2 font-display text-base font-semibold text-[#6D28D9] animate-scene-enter">
              ¡Que todos tus deseos se cumplan este nuevo año! 🥳💜
            </p>
          )}
        </div>

        {/* Mobile-friendly action bar */}
        <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#EFE6FA] pt-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] rounded-xl px-4 py-2 text-sm font-medium text-[#544269] hover:bg-[#FAF5FF] hover:text-[#241634] transition-colors cursor-pointer"
          >
            Volver al inicio
          </button>

          <button
            type="button"
            onClick={onContinueToLetter}
            className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-semibold text-white shadow-sm active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap ${
              allBlownOut
                ? 'bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#A855F7] shadow-[0_12px_26px_-10px_rgba(124,58,237,0.5)]'
                : 'bg-[#6D28D9] hover:bg-[#5B21B6]'
            }`}
          >
            <span>{allBlownOut ? 'Ahora lee tu carta 💌' : 'Ir a mi carta 💌'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
