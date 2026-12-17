import { useEffect, useState } from 'react';
import { Check, FileText, Heart, MailOpen, RotateCcw, Share2, Star } from 'lucide-react';

const CUSTOM_BIRTHDAY_CARD_IMG = './assets/aistudio/tarjeta_cumple_8b61491a.png';

interface LetterSceneProps {
  onBackToCandles: () => void;
  onRestart: () => void;
  onSendHugBurst: () => void;
}

const LETTER_PARAGRAPHS = [
  'Deyyy, ¡feliz cumpleeee! 🥳💕 Espero que tengas un día lleno de alegría y momentos muy especiales, que estés rodeada de mucho cariño y que te consientan bastante.',
  'Sabes que eres una chica muy fuerte y valiente, y admiro mucho esa manera que tienes de enfrentar las cosas que se te presentan. ¡No te rindas! Sigue adelante con esa fuerza y esas ganas de lograr lo que te propones.',
  'De todo corazón, deseo que este nuevo año de vida venga lleno de cosas lindas para ti, tanto en tus proyectos personales como en tus emprendimientos y todas esas metas que tengas por cumplir.',
  'Te mando un abrazo muy fuerte y nos vemos el domingo para celebrarlo como se debe jajajaja. ❤️',
];

interface FloatingHeartItem {
  id: number;
  driftX: string;
  leftPercent: number;
}

export function LetterScene({
  onBackToCandles,
  onRestart,
  onSendHugBurst,
}: LetterSceneProps) {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [showLargeText, setShowLargeText] = useState(false);
  const [cardImgError, setCardImgError] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [hugsCount, setHugsCount] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeartItem[]>([]);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!envelopeOpened || !showLargeText) return;
    if (visibleCount >= LETTER_PARAGRAPHS.length) return;

    const timer = window.setTimeout(
      () => {
        setVisibleCount((prev) => Math.min(prev + 1, LETTER_PARAGRAPHS.length));
      },
      visibleCount === 0 ? 120 : 450
    );

    return () => window.clearTimeout(timer);
  }, [envelopeOpened, showLargeText, visibleCount]);

  const handleOpenEnvelope = () => {
    setEnvelopeOpened(true);
    setVisibleCount(LETTER_PARAGRAPHS.length);
  };

  const handleSendHug = () => {
    setHugsCount((prev) => prev + 1);
    onSendHugBurst();

    const batch: FloatingHeartItem[] = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      driftX: `${Math.round((Math.random() - 0.5) * 90)}px`,
      leftPercent: 20 + Math.random() * 60,
    }));

    setFloatingHearts((prev) => [...prev.slice(-18), ...batch]);
    window.setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((item) => !batch.some((b) => b.id === item.id)));
    }, 2400);
  };

  const handleShare = async () => {
    const shareData = {
      title: '¡Feliz Cumpleaños, Deysi!',
      text: '¡Hey, Deysi! 💜 Hoy es tu día y hay una sorpresa esperándote aquí:',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareFeedback('Enlace listo para compartir');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareFeedback('Enlace copiado para WhatsApp');
      }
    } catch {
      setShareFeedback('Copia el enlace desde tu navegador');
    }

    window.setTimeout(() => setShareFeedback(null), 3000);
  };

  return (
    <section
      aria-labelledby="letter-heading"
      className="animate-scene-enter mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-10"
    >
      <div className="space-y-6">
        {/* Custom Illustrated Birthday Card + Readable Letter */}
        <div className="rounded-3xl border border-[#E6D9F5] bg-white p-5 shadow-[0_18px_45px_-22px_rgba(124,58,237,0.18)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6FA] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#6D28D9]">
                Paso final · Dedicatoria personal 💜
              </p>
              <h1
                id="letter-heading"
                className="mt-1 font-display text-2xl font-bold text-[#241634] sm:text-3xl"
              >
                Una carta para ti, Deysi
              </h1>
            </div>

            {envelopeOpened && !cardImgError && (
              <button
                type="button"
                onClick={() => setShowLargeText((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6D9F5] bg-[#FAF7FF] px-3 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#F3E8FF] transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showLargeText ? 'Ver tarjeta ilustrada' : 'Leer en texto grande'}</span>
              </button>
            )}
          </div>

          {!envelopeOpened ? (
            <div className="my-6 flex flex-col items-center rounded-2xl border border-[#E9DDF8] bg-gradient-to-br from-[#FAF5FF] via-[#FCF9FF] to-[#FEF9E7] p-6 text-center sm:p-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#6D28D9] shadow-xs">
                <MailOpen className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#241634]">
                Tienes un mensaje guardado aquí
              </h2>
              <p className="mt-2 max-w-sm text-sm text-[#544269]">
                Toca el sobre sellado con cariño morado para abrir tu tarjeta especial.
              </p>
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-6 inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-[#6D28D9] px-6 py-3 font-display text-base font-semibold text-white shadow-sm hover:bg-[#5B21B6] active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>Abrir sobre 💌</span>
              </button>
            </div>
          ) : showLargeText || cardImgError ? (
            <article className="mt-5 space-y-4 text-[15px] leading-[1.75] text-[#2F1F42] sm:text-[16px]">
              {LETTER_PARAGRAPHS.slice(0, visibleCount).map((paragraph, idx) => (
                <p
                  key={idx}
                  className="animate-scene-enter"
                  style={{ animationDuration: '380ms' }}
                >
                  {paragraph}
                </p>
              ))}

              <div className="flex items-center justify-end gap-2 pt-2 text-sm font-semibold text-[#6D28D9] animate-scene-enter">
                <Heart className="h-4 w-4 fill-[#7C3AED] text-[#7C3AED]" aria-hidden="true" />
                <span>Con muchísimo cariño · Borahae 💜</span>
              </div>
            </article>
          ) : (
            <div className="mt-5 flex flex-col items-center animate-scene-enter">
              <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#EFE2EC] bg-[#F5EFE6] shadow-md">
                <img
                  src={CUSTOM_BIRTHDAY_CARD_IMG}
                  alt="Tarjeta personalizada de cumpleaños para Deysi con dedicatoria especial y Jungkook con flores"
                  referrerPolicy="no-referrer"
                  onError={() => setCardImgError(true)}
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>
          )}
        </div>

        {/* Closing Wish + Interactive 8 BT21 Characters */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E6D9F5] bg-gradient-to-br from-[#F5F0FF] via-[#FCF9FF] to-[#FEF9E7] p-6 text-center shadow-[0_20px_45px_-24px_rgba(124,58,237,0.24)] sm:p-10">
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {floatingHearts.map((heart) => (
              <span
                key={heart.id}
                className="animate-heart-rise absolute bottom-10 text-2xl"
                style={
                  {
                    left: `${heart.leftPercent}%`,
                    '--drift-x': heart.driftX,
                  } as React.CSSProperties
                }
              >
                💜
              </span>
            ))}
          </div>

          <div
            className="relative z-10 flex items-center justify-center gap-3 text-[#D97706]"
            aria-hidden="true"
          >
            <Star className="h-4 w-4 fill-[#FBBF24]" />
            <Heart className="h-6 w-6 fill-[#7C3AED] text-[#7C3AED] animate-float-gentle" />
            <Star className="h-4 w-4 fill-[#FBBF24]" />
          </div>

          <h2
            className="relative z-10 mx-auto mt-3 max-w-2xl font-display text-2xl font-bold leading-snug text-[#241634] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Que este nuevo capítulo venga cargado de cosas bonitas. 💗
          </h2>

          <div className="relative z-10 mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleSendHug}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#A855F7] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_12px_26px_-10px_rgba(124,58,237,0.5)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Heart className="h-5 w-5 fill-white" aria-hidden="true" />
              <span>
                Enviar abrazo virtual{hugsCount > 0 ? ` (${hugsCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#E6D9F5] bg-white px-5 py-3 text-sm font-semibold text-[#241634] hover:bg-[#FAF5FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              {shareFeedback ? (
                <>
                  <Check className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                  <span>{shareFeedback}</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
                  <span>Compartir enlace</span>
                </>
              )}
            </button>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-[#EAE0F5] pt-5">
            <button
              type="button"
              onClick={onBackToCandles}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#544269] hover:bg-white/80 hover:text-[#241634] transition-colors cursor-pointer"
            >
              Volver a las velitas
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-[#6D28D9] hover:bg-white/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
