import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CelebrationScene } from './components/CelebrationScene';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { FloatingBalloons } from './components/FloatingBalloons';
import { LetterScene } from './components/LetterScene';
import { WelcomeScene } from './components/WelcomeScene';
import { DEFAULT_MUSIC_CONFIG, extractYouTubeId } from './config/musicConfig';
import { ConfettiBurstRequest, MusicConfiguration, SceneId } from './types/birthday';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export default function App() {
  const [activeScene, setActiveScene] = useState<SceneId>('welcome');
  const [confettiBurst, setConfettiBurst] = useState<ConfettiBurstRequest | null>(null);
  const [balloonToast, setBalloonToast] = useState<string | null>(null);

  // Music Player persistent state
  const [musicConfig, setMusicConfig] = useState<MusicConfiguration>(DEFAULT_MUSIC_CONFIG);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [musicStatusMsg, setMusicStatusMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const pendingAutoPlayRef = useRef(false);
  const userManuallyPausedRef = useRef(false);
  const initialAutoPlayDoneRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const triggerConfetti = useCallback((xRatio = 0.5, yRatio = 0.4, count = 80) => {
    setConfettiBurst({
      id: Date.now() + Math.random(),
      xRatio,
      yRatio,
      count,
    });
  }, []);

  const navigateToScene = useCallback(
    (scene: SceneId, withConfetti = false) => {
      setActiveScene(scene);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (withConfetti) {
        window.setTimeout(() => {
          triggerConfetti(0.5, 0.35, 92);
        }, 140);
      }
    },
    [triggerConfetti]
  );

  const handleBalloonPop = useCallback(
    (xRatio: number, yRatio: number, message: string) => {
      triggerConfetti(xRatio, yRatio, 38);
      setBalloonToast(message);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setBalloonToast(null);
      }, 2500);
    },
    [triggerConfetti]
  );

  // Sync volume & mute to active audio / YouTube player
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume / 100;
      audio.muted = isMuted;
    }
    const yt = ytPlayerRef.current;
    if (yt && typeof yt.setVolume === 'function') {
      yt.setVolume(volume);
      if (isMuted) {
        yt.mute();
      } else {
        yt.unMute();
      }
    }
  }, [volume, isMuted]);

  // Setup YouTube player only if sourceType === 'youtube'
  useEffect(() => {
    if (musicConfig.sourceType !== 'youtube') {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      return;
    }

    const videoId = extractYouTubeId(musicConfig.youtubeUrl);
    if (!videoId) return;

    setIsReady(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setMusicStatusMsg(null);

    let cancelled = false;

    const mountPlayer = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
      }
      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        height: '200',
        width: '200',
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          playsinline: 1,
          enablejsapi: 1,
          rel: 0,
          ...(window.location.origin.startsWith('http')
            ? { origin: window.location.origin }
            : {}),
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            setIsReady(true);
            event.target.setVolume(volume);
            if (isMuted) event.target.mute();
            setDuration(event.target.getDuration() || 0);
            if (pendingAutoPlayRef.current || (!initialAutoPlayDoneRef.current && !userManuallyPausedRef.current)) {
              pendingAutoPlayRef.current = false;
              initialAutoPlayDoneRef.current = true;
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
            const endedState = window.YT?.PlayerState?.ENDED ?? 0;
            if (event.data === playingState) {
              setIsPlaying(true);
              setMusicStatusMsg(null);
              setDuration(ytPlayerRef.current?.getDuration() || 0);
            } else if (event.data === endedState) {
              setIsPlaying(false);
              setCurrentTime(0);
            } else {
              setIsPlaying(false);
            }
          },
          onError: () => {
            if (cancelled) return;
            setIsPlaying(false);
            setMusicStatusMsg(
              'No se pudo reproducir este enlace de YouTube. Verifica que permita reproducción integrada.'
            );
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      window.onYouTubeIframeAPIReady = mountPlayer;
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [musicConfig.sourceType, musicConfig.youtubeUrl]);

  // Poll YouTube current time while playing
  useEffect(() => {
    if (musicConfig.sourceType !== 'youtube' || !isPlaying) return;
    const interval = window.setInterval(() => {
      if (ytPlayerRef.current) {
        setCurrentTime(ytPlayerRef.current.getCurrentTime() || 0);
        const dur = ytPlayerRef.current.getDuration();
        if (dur > 0) setDuration(dur);
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [musicConfig.sourceType, isPlaying]);

  // Reset audio tracking when music source changes
  useEffect(() => {
    if (musicConfig.sourceType === 'mp3') {
      setIsReady(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setMusicStatusMsg(null);
    } else if (musicConfig.sourceType === 'unconfigured') {
      setIsReady(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  }, [musicConfig.sourceType, musicConfig.mp3Url]);

  const startMusicIfConfigured = useCallback(async () => {
    if (isPlaying || userManuallyPausedRef.current) return;

    if (musicConfig.sourceType === 'mp3' && audioRef.current) {
      try {
        setMusicStatusMsg(null);
        await audioRef.current.play();
      } catch {
        // Ignore if file hasn't been added yet or blocked
      }
    } else if (musicConfig.sourceType === 'youtube') {
      setMusicStatusMsg(null);
      if (ytPlayerRef.current && isReady) {
        ytPlayerRef.current.playVideo();
      } else {
        pendingAutoPlayRef.current = true;
      }
    }
  }, [isPlaying, isReady, musicConfig.sourceType]);

  // Unlock music immediately on the user's very first interaction if browser blocked initial load autoplay
  useEffect(() => {
    if (isPlaying || userManuallyPausedRef.current || musicConfig.sourceType === 'unconfigured') {
      return;
    }

    const unlockOnFirstTouch = () => {
      void startMusicIfConfigured();
    };

    window.addEventListener('pointerdown', unlockOnFirstTouch, { once: true });
    window.addEventListener('keydown', unlockOnFirstTouch, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstTouch);
      window.removeEventListener('keydown', unlockOnFirstTouch);
    };
  }, [isPlaying, musicConfig.sourceType, startMusicIfConfigured]);

  const handleOpenSurprise = () => {
    userManuallyPausedRef.current = false;
    void startMusicIfConfigured();
    navigateToScene('candles', true);
  };

  const handleTogglePlay = async () => {
    if (musicConfig.sourceType === 'unconfigured') {
      setMusicStatusMsg(
        'Aún no se ha asignado la canción definitiva. Pulsa «Elegir canción» para probar un MP3 o enlace de YouTube.'
      );
      return;
    }

    if (musicConfig.sourceType === 'mp3') {
      const audio = audioRef.current;
      if (!audio) return;
      if (isPlaying) {
        userManuallyPausedRef.current = true;
        audio.pause();
      } else {
        userManuallyPausedRef.current = false;
        try {
          setMusicStatusMsg(null);
          await audio.play();
        } catch {
          setMusicStatusMsg(
            'No se encontró el archivo MP3 configurado. Elige un archivo local o revisa la ruta.'
          );
        }
      }
      return;
    }

    if (musicConfig.sourceType === 'youtube') {
      const yt = ytPlayerRef.current;
      if (!yt || !isReady) {
        userManuallyPausedRef.current = false;
        pendingAutoPlayRef.current = true;
        setMusicStatusMsg('Preparando la canción, empezará en un segundo...');
        return;
      }
      setMusicStatusMsg(null);
      if (isPlaying) {
        userManuallyPausedRef.current = true;
        yt.pauseVideo();
      } else {
        userManuallyPausedRef.current = false;
        yt.playVideo();
      }
    }
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (musicConfig.sourceType === 'mp3' && audioRef.current) {
      audioRef.current.currentTime = time;
    } else if (musicConfig.sourceType === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(time, true);
    }
  };

  const handleUpdateMusicConfig = (next: MusicConfiguration) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setMusicStatusMsg(null);
    setMusicConfig(next);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-gradient-to-b from-[#FCF9FF] via-[#F7F1FF] to-[#FEFCE8]/40 text-[#241634]">
      {/* Subtle pastel Borahae & Golden ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#EDE9FE]/70 blur-3xl" />
        <div className="absolute top-1/3 -right-28 h-80 w-80 rounded-full bg-[#F3E8FF]/70 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-[#FEF3C7]/55 blur-3xl" />
      </div>

      <ConfettiCanvas burst={confettiBurst} />
      <FloatingBalloons onPop={handleBalloonPop} />

      {/* Transient balloon pop toast */}
      {balloonToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-2xl border border-[#DDD6FE] bg-white/95 px-5 py-2.5 font-display text-sm font-semibold text-[#6D28D9] shadow-md animate-scene-enter"
        >
          {balloonToast}
        </div>
      )}

      {/* Persistent hidden audio & YouTube container so music continues across scenes */}
      <audio
        ref={audioRef}
        src={musicConfig.sourceType === 'mp3' ? musicConfig.mp3Url : undefined}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setIsReady(true);
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => {
          setIsPlaying(false);
          if (musicConfig.sourceType === 'mp3') {
            setMusicStatusMsg(
              'No se pudo cargar el archivo MP3. Colócalo en public/audio/cancion.mp3 o selecciona uno local.'
            );
          }
        }}
      />
      <div
        className="pointer-events-none fixed bottom-0 right-0 h-[200px] w-[200px] overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <div ref={ytContainerRef} />
      </div>

      <main className="relative z-20 flex flex-1 items-center justify-center py-4 sm:py-6">
        {activeScene === 'welcome' && (
          <WelcomeScene
            onOpenSurprise={handleOpenSurprise}
            onImageTapConfetti={(x, y) => triggerConfetti(x, y, 56)}
            onBurstConfetti={() => triggerConfetti(0.5, 0.28, 86)}
            isPlaying={isPlaying}
            statusMessage={musicStatusMsg}
            onTogglePlay={handleTogglePlay}
          />
        )}

        {activeScene === 'candles' && (
          <CelebrationScene
            onBack={() => navigateToScene('welcome')}
            onContinueToLetter={() => navigateToScene('letter', true)}
            onCandleWishComplete={() => triggerConfetti(0.5, 0.38, 100)}
            onMiniBurst={(x, y) => triggerConfetti(x, y, 30)}
          />
        )}

        {activeScene === 'letter' && (
          <LetterScene
            onBackToCandles={() => navigateToScene('candles')}
            onRestart={() => navigateToScene('welcome')}
            onSendHugBurst={() => triggerConfetti(0.5, 0.5, 68)}
          />
        )}
      </main>

      {/* Lightweight floating audio control during candles/letter ONLY when a song is configured */}
      {activeScene !== 'welcome' && musicConfig.sourceType !== 'unconfigured' && (
        <div className="fixed right-4 bottom-4 z-30 flex items-center gap-1.5 rounded-2xl border border-[#E7DCF4] bg-white/95 p-1.5 shadow-md backdrop-blur-md">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Música</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C475F] hover:bg-[#F3E8FF] transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
