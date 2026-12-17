import { useState } from 'react';
import { Sparkles } from 'lucide-react';

const JK_DEYSI_CAKE_IMG = './assets/aistudio/Dise_o_sin_t_tulo__1__0ce350c5.webp';
const JK_CAKE_FALLBACK_IMG = './assets/aistudio/image_b8453171.png';
const COOKY_STICKER_IMG = './assets/aistudio/dibujo_4_bf264680.webp';

interface WelcomeSceneProps {
  onOpenSurprise: () => void;
  onImageTapConfetti: (xRatio: number, yRatio: number) => void;
  onBurstConfetti: () => void;
  isPlaying: boolean;
  statusMessage: string | null;
  onTogglePlay: () => void;
}

export function WelcomeScene({
  onOpenSurprise,
  onImageTapConfetti,
  onBurstConfetti,
  isPlaying,
  statusMessage,
  onTogglePlay,
}: WelcomeSceneProps) {
  const [useFallbackImg, setUseFallbackImg] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [cookyGreeted, setCookyGreeted] = useState(false);

  const handleCakeTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onImageTapConfetti(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );
  };

  const handleCookyTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    setCookyGreeted(true);
    const rect = e.currentTarget.getBoundingClientRect();
    onImageTapConfetti(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );
    window.setTimeout(() => setCookyGreeted(false), 2400);
  };

  return (
    <section
      aria-labelledby="welcome-heading"
      className="animate-scene-enter mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-10"
    >
      {/* Hero Welcome Card — Jungkook + "Happy birthday Deysi" cake, Spinning Vinyl Disc & Cooky */}
      <div className="grid items-center gap-8 rounded-3xl border border-[#E6D9F5] bg-white/95 p-5 shadow-[0_20px_50px_-24px_rgba(124,58,237,0.22)] sm:p-10 lg:grid-cols-12 lg:gap-10">
        {/* Jungkook photo card with Spinning Vinyl Disc on bottom-left and Cooky on bottom-right */}
        <div className="relative mx-auto flex w-full max-w-[265px] justify-center sm:max-w-[300px] lg:order-2 lg:col-span-5 lg:max-w-[320px]">
          <button
            type="button"
            onClick={handleCakeTap}
            aria-label="Jungkook sosteniendo un pastel que dice Happy birthday Deysi. Pulsa para lanzar sorpresitas BT21"
            className="group relative w-full overflow-hidden rounded-3xl border border-[#EAD4E5] bg-gradient-to-b from-[#F9E7F0] via-[#F3E8FF] to-[#FCE7F3] p-2 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C3AED] cursor-pointer"
          >
            {imageError ? (
              <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3E8FF] via-[#FEF9E7] to-[#FCE7F3] p-6 text-center">
                <span className="text-5xl" aria-hidden="true">🐰💜</span>
                <span className="mt-3 font-display text-xl font-bold text-[#6D28D9]">
                  Happy birthday Deysi
                </span>
              </div>
            ) : useFallbackImg ? (
              <img
                src={JK_CAKE_FALLBACK_IMG}
                alt="Jungkook con diadema de Happy Birthday sosteniendo un pastel con vela encendida"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="aspect-[3/4] w-full rounded-2xl object-cover object-center"
              />
            ) : (
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <img
                  src={JK_DEYSI_CAKE_IMG}
                  alt="Jungkook con diadema de Happy Birthday sosteniendo un pastel que dice Happy birthday Deysi"
                  referrerPolicy="no-referrer"
                  onError={() => setUseFallbackImg(true)}
                  className="h-full w-full scale-[1.18] object-cover object-[47%_50%] [mask-image:radial-gradient(ellipse_62%_92%_at_47%_52%,#000_64%,transparent_98%)]"
                />
              </div>
            )}
          </button>

          {/* Spinning Vinyl Disc on the opposite bottom-left corner */}
          <button
            type="button"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pausar música' : 'Toca el disco para reproducir'}
            aria-label={
              isPlaying
                ? 'Disco girando: canción sonando. Pulsa para pausar'
                : 'Disco musical detenido. Pulsa para reproducir la canción'
            }
            className="group absolute -bottom-3 -left-2 sm:-left-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C084FC] bg-[#241634] shadow-[0_12px_24px_-6px_rgba(109,40,217,0.55)] transition-transform hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
          >
            <div
              className={`relative flex h-13 w-13 items-center justify-center rounded-full border border-white/15 bg-[radial-gradient(circle,#3B2454_0%,#1D112B_68%,#130A1D_100%)] ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={isPlaying ? { animationDuration: '3.2s' } : undefined}
            >
              <span aria-hidden="true" className="h-9 w-9 rounded-full border border-white/15" />
              <span className="absolute flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#A855F7] shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#241634]" />
              </span>
            </div>
            {!isPlaying && (
              <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#DDD6FE] bg-white px-2 py-0.5 text-[10px] font-bold text-[#6D28D9] shadow-xs">
                Música 🎵
              </span>
            )}
          </button>

          {/* Cooky sticker on the bottom-right corner */}
          <button
            type="button"
            onClick={handleCookyTap}
            title="Toca a Cooky"
            aria-label="Cooky saludando. Toca para lanzar sorpresitas"
            className="animate-float-gentle absolute -right-2 -bottom-3 sm:-right-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-transform hover:scale-110 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7C3AED]"
          >
            <img
              src={COOKY_STICKER_IMG}
              alt="Cooky"
              referrerPolicy="no-referrer"
              className="h-15 w-15 object-contain drop-shadow-md"
            />
          </button>

          {cookyGreeted && (
            <span className="animate-scene-enter pointer-events-none absolute right-0 -top-3 rounded-2xl border border-[#FBCFE8] bg-white px-3 py-1 text-xs font-bold text-[#9D174D] shadow-sm">
              ¡Cooky te desea feliz cumple! 🐰
            </span>
          )}
        </div>

        {/* Copy + Main Surprise CTA + BT21 Burst trigger */}
        <div className="flex flex-col items-center text-center lg:order-1 lg:col-span-7 lg:items-start lg:text-left">
          <p className="text-xs font-semibold tracking-wide text-[#6D28D9]">
            Edición Borahae & Golden 💜 · Especial para Deysi
          </p>

          <h1
            id="welcome-heading"
            className="mt-2 font-display text-4xl font-bold tracking-tight text-[#241634] sm:text-5xl lg:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            ¡HEY, DEYSI! 🎉
          </h1>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#544269] sm:text-lg">
            Hoy es tu día y tengo una pequeña sorpresa para ti...
          </p>

          <div className="mt-6 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onOpenSurprise}
              className="inline-flex min-h-[54px] items-center justify-center rounded-2xl bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#A855F7] px-7 py-3.5 font-display text-base font-semibold tracking-wide text-white shadow-[0_14px_30px_-10px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] cursor-pointer whitespace-nowrap"
            >
              ABRIR MI SORPRESA 💌
            </button>

            <button
              type="button"
              onClick={onBurstConfetti}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#FDE68A] bg-[#FEF9E7] px-5 py-3 text-sm font-semibold text-[#92400E] hover:bg-[#FEF3C7] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              <span>Lluvia de BT21</span>
            </button>
          </div>

          {statusMessage && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-[#E9D5FF] bg-[#FAF5FF] px-3.5 py-2 text-xs font-medium text-[#6D28D9]"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
