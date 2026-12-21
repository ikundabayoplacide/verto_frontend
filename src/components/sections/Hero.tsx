import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetHeroSlidesQuery } from '../../app/api';

const FADE_MS = 2000;
const IMAGE_DURATION_MS = 7000;
const DEFAULT_SLIDES = ['/images/vero3.mp4', '/images/vero2.mp4', '/images/vero1.mp4']
  .map((videoUrl) => ({ id: videoUrl, videoUrl, imageUrl: '' }));

type HeroSlide = { id: string | number; videoUrl?: string; imageUrl?: string };

function HeroSkeleton() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-primary-900">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-primary-700 via-primary-800 to-primary-900 motion-reduce:animate-none" />
    </div>
  );
}

function HeroMedia({ slide, index, active, incoming, visible, loop, onStarted, onAdvance, onFailure }: {
  slide: HeroSlide;
  index: number;
  active: boolean;
  incoming: boolean;
  visible: boolean;
  loop: boolean;
  onStarted: (index: number) => void;
  onAdvance: () => void;
  onFailure: (index: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [failed, setFailed] = useState(false);
  const showVideo = Boolean(slide.videoUrl) && !videoFailed;
  const loading = active && !ready && !failed;

  const handleError = useCallback(() => {
    setReady(false);
    if (showVideo && slide.imageUrl) setVideoFailed(true);
    else { setFailed(true); onFailure(index); }
  }, [showVideo, slide.imageUrl, onFailure, index]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;
    if (active) {
      void video.play().catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) handleError();
      });
    } else {
      video.pause();
      video.currentTime = 0;
    }
    return () => video.pause();
  }, [active, showVideo, handleError]);

  useEffect(() => {
    if (!active || showVideo || !ready || failed) return;
    onStarted(index);
    if (incoming || loop) return;
    const timer = window.setTimeout(onAdvance, IMAGE_DURATION_MS - FADE_MS);
    return () => window.clearTimeout(timer);
  }, [active, showVideo, ready, failed, incoming, loop, index, onStarted, onAdvance]);

  return (
    <div aria-hidden={!active} aria-busy={loading} className={`absolute inset-0 transition-opacity duration-[2000ms] ease-in-out motion-reduce:transition-none ${incoming ? 'z-[1]' : 'z-0'} ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {loading && !incoming && <><HeroSkeleton /><span role="status" className="sr-only">Loading hero background</span></>}
      {showVideo
        ? <video ref={videoRef} src={slide.videoUrl} muted playsInline preload="auto" loop={loop} onPlaying={() => { setReady(true); onStarted(index); }} onTimeUpdate={(event) => {
            const video = event.currentTarget;
            if (active && !incoming && !loop && Number.isFinite(video.duration) && video.duration - video.currentTime <= Math.min(FADE_MS / 1000, video.duration / 2)) onAdvance();
          }} onEnded={() => { if (active && !incoming && !loop) onAdvance(); }} onError={handleError} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`} />
        : slide.imageUrl && !failed && <img src={slide.imageUrl} alt="" onLoad={() => setReady(true)} onError={handleError} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`} />}
    </div>
  );
}

function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [current, setCurrent] = useState(0);
  const [requested, setRequested] = useState(false);
  const [fading, setFading] = useState(false);
  const [unavailable, setUnavailable] = useState<number[]>([]);
  let next: number | null = null;
  for (let step = 1; step < slides.length; step++) {
    const candidate = (current + step) % slides.length;
    if (!unavailable.includes(candidate)) { next = candidate; break; }
  }

  const advance = useCallback(() => {
    if (next !== null) setRequested(true);
  }, [next]);

  const onStarted = useCallback((index: number) => {
    if (requested && index === next) setFading(true);
  }, [requested, next]);

  const onFailure = useCallback((index: number) => {
    setUnavailable((previous) => previous.includes(index) ? previous : [...previous, index]);
    if (index === current) setRequested(true);
    if (index !== current) setFading(false);
  }, [current]);

  useEffect(() => {
    if (!fading || next === null) return;
    const timer = window.setTimeout(() => {
      setCurrent(next);
      setRequested(false);
      setFading(false);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [fading, next]);

  return <div className="absolute inset-0 bg-primary-900">
    {[current, ...(next === null ? [] : [next])].map((index) => <HeroMedia
      key={`${index}:${slides[index].id}`}
      slide={slides[index]}
      index={index}
      active={index === current || requested}
      incoming={index !== current}
      visible={index === current || fading}
      loop={next === null}
      onStarted={onStarted}
      onAdvance={advance}
      onFailure={onFailure}
    />)}
  </div>;
}

function HeroBackground() {
  const { data, isLoading } = useGetHeroSlidesQuery();
  const slides = useMemo(() => {
    const active = (data ?? []).filter((slide) => slide.active !== false && (slide.videoUrl || slide.imageUrl));
    return active.length ? [...active].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : DEFAULT_SLIDES;
  }, [data]);

  if (isLoading) return <><HeroSkeleton /><span role="status" className="sr-only">Loading hero background</span></>;

  return <HeroCarousel key={slides.map((slide) => `${slide.id}:${slide.videoUrl}:${slide.imageUrl}`).join('|')} slides={slides} />;
}

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] w-full overflow-hidden">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <HeroBackground />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-primary-900/90 via-primary-900/60 to-primary-900/30" />

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-10 pt-30 md:pt-32 ">
        <span data-reveal className="flex items-center gap-3 mb-6">
          <span aria-hidden="true" className="w-8 h-px bg-accent-400" />
          <span className="text-xs font-bold text-accent-400 uppercase tracking-[0.2em]">Financial &amp; Investment Advisory</span>
          <span aria-hidden="true" className="w-8 h-px bg-accent-400" />
        </span>
        <h1 data-reveal className="text-white font-black leading-[0.95] text-5xl md:text-7xl uppercase tracking-tight">
          Empowering Your
          <span className="block text-accent-400 mt-2">Growth.</span>
        </h1>
        <p data-reveal className="mt-6 text-white/85 text-lg md:text-xl max-w-xl leading-relaxed">
          Verto Holdings Ltd specialized consultancy in capital raising, financial structuring, ESG advisory, and capital market development across Rwanda and East Africa.
        </p>
        <div data-reveal className="mt-10 flex flex-wrap gap-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 rounded-full bg-accent-500 hover:bg-accent-400 text-white px-7 py-3.5 font-bold text-sm uppercase tracking-widest shadow-lg shadow-black/20 transition"
          >
            Get a Consultation
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-3 rounded-full border border-white/30 text-white/85 hover:border-white/70 hover:text-white px-7 py-3.5 font-semibold text-sm uppercase tracking-widest transition"
          >
            Who We Are
          </Link>
        </div>
      </div>

      {/* <img src={IMG.sun} aria-hidden="true" className="absolute -top-10 -right-10 w-[420px] opacity-10 pointer-events-none select-none" /> */}

      <svg aria-hidden="true" viewBox="0 0 1440 120" className="pointer-events-none absolute bottom-0 inset-x-0 z-20 w-full text-white" preserveAspectRatio="none">
        <polygon points="0,120 0,60 240,90 480,40 720,80 960,30 1200,70 1440,20 1440,120" fill="currentColor" />
      </svg>
    </section>
  );
}
