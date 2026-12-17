import { useEffect, useRef } from 'react';
import { ConfettiBurstRequest } from '../types/birthday';

interface ConfettiCanvasProps {
  burst: ConfettiBurstRequest | null;
}

interface AnimalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  imgIndex: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
}

const BT21_SPRITE_URLS = [
  './assets/aistudio/dibujo_4_bf264680.webp', // Cooky
  './assets/aistudio/dibujo_3_87bf98ef.webp', // Tata
  './assets/aistudio/dibujo_2_5ce73f61.webp', // Chimmy
  './assets/aistudio/dibujo_5_970430c5.webp', // Koya
  './assets/aistudio/dibujo_6_298234c8.webp', // RJ
  './assets/aistudio/dibujo_7_c8d81597.webp', // Mang
  './assets/aistudio/dibujo_8_53f70fce.webp', // Shooky
  './assets/aistudio/dibujo_1_d319ac14.webp', // Van
];

const FALLBACK_COLORS = ['#7C3AED', '#F59E0B', '#EC4899', '#A855F7'];

export function ConfettiCanvas({ burst }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<AnimalParticle[]>([]);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef<number | null>(null);

  // Preload BT21 transparent character sprites once
  useEffect(() => {
    imagesRef.current = BT21_SPRITE_URLS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!burst) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const originX = (burst.xRatio ?? 0.5) * window.innerWidth;
    const originY = (burst.yRatio ?? 0.45) * window.innerHeight;
    // Scale burst count gently for larger character sprites so they stay crisp & readable
    const rawCount = burst.count ?? 60;
    const count = Math.min(Math.max(Math.round(rawCount * 0.42), 14), 38);

    const startOffset = Math.floor(Math.random() * BT21_SPRITE_URLS.length);

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
      const speed = 4.5 + Math.random() * 8.5;
      particlesRef.current.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 28,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        size: 28 + Math.random() * 18,
        imgIndex: (startOffset + i) % BT21_SPRITE_URLS.length,
        rotation: (Math.random() - 0.5) * 0.45,
        vRot: (Math.random() - 0.5) * 0.06,
        life: 0,
        maxLife: 90 + Math.random() * 50,
      });
    }

    if (rafRef.current !== null) return;

    const tick = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        rafRef.current = null;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const next: AnimalParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.986;
        p.vy += 0.22; // gentle gravity
        p.rotation += p.vRot;

        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 2.2));
        const img = imagesRef.current[p.imgIndex];

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          ctx.fillStyle = FALLBACK_COLORS[p.imgIndex % FALLBACK_COLORS.length];
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;

      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [burst]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
