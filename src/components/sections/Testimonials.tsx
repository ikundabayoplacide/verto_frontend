import { useCallback, useEffect, useRef, useState } from 'react';

export function Testimonials({ testimonials: items }: { testimonials?: any[] }) {
  const [current, setCurrent] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const safeItems = items ?? [];

  const advance = useCallback((direction: 1 | -1) => {
    setSlideDirection(direction);
    setCurrent((index) => (index + direction + safeItems.length) % safeItems.length);
  }, [safeItems.length]);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (safeItems.length > 1) timerRef.current = setInterval(() => advance(1), 7000);
  }, [advance, safeItems.length]);

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startTimer]);

  if (!items?.length) return null;
  const t = items[current] ?? items[0];

  return (
    <section id="testimonials" className="relative overflow-hidden bg-white py-12 sm:py-16">
      <div className="relative mx-auto max-w-5xl px-6 lg:px-10">
        <div className="mb-10 text-center">
          <span className="mb-4 flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent-500" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">What Clients Say About Us</span>
            <span aria-hidden="true" className="h-px w-8 bg-accent-500" />
          </span>
          <h2 className="text-3xl font-black uppercase tracking-tight text-primary-900 md:text-4xl">Testimonials</h2>
        </div>
        <div key={t.id ?? current} className={`testimonial-slide-in ${slideDirection < 0 ? 'testimonial-slide-in-left' : 'testimonial-slide-in-right'} mx-auto flex w-full max-w-4xl flex-col items-center gap-6 md:flex-row`} aria-live="polite">
          <div className="relative z-10 flex h-64 w-full max-w-[320px] flex-none items-center justify-center overflow-hidden rounded-2xl bg-secondary-100 shadow-xl sm:h-72 md:h-80 md:w-80" style={{ flexBasis: '320px' }}>
            {t.portrait ? <img src={t.portrait} alt={t.name} className="h-full w-full object-cover" /> : (
              <svg className="h-28 w-28 text-secondary-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-3.33 0-10 1.67-10 5v2a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2c0-3.33-6.67-5-10-5Z" /></svg>
            )}
          </div>
          <div className="min-h-[250px] w-full min-w-0 flex-1 rounded-2xl bg-secondary-50 px-6 py-7 shadow-lg sm:px-8 md:flex md:flex-col md:justify-center md:pr-6">
            <svg className="mb-3 h-8 w-8 text-accent-500/30" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.17 6A5.17 5.17 0 002 11.17V18h7v-6H5.5a3.5 3.5 0 013.5-3.5V6H7.17zm10 0A5.17 5.17 0 0012 11.17V18h7v-6h-3.5a3.5 3.5 0 013.5-3.5V6h-1.83z" /></svg>
            <blockquote className="mb-5 text-sm leading-relaxed text-primary-900 sm:text-base">{t.text}</blockquote>
            {Number.isFinite(Number(t.rating)) && Number(t.rating) > 0 && <div className="mb-5 flex gap-1" aria-label={`${t.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => <svg key={i} className={`h-4 w-4 ${i < Number(t.rating) ? 'fill-amber-400 text-amber-400' : 'fill-none text-secondary-300'}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m12 3 2.8 5.68 6.27.91-4.54 4.43 1.07 6.25L12 17.32l-5.6 2.95 1.07-6.25-4.54-4.43 6.27-.91L12 3z" /></svg>)}
            </div>}
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-lg font-black tracking-wide text-primary-900">{t.name}</p>
                <p className="mt-1 text-sm text-secondary-500">{[t.role, t.company].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous testimonial" onClick={() => { advance(-1); startTimer(); }} className="flex h-12 w-12 items-center justify-center rounded-full border border-secondary-200 bg-white text-primary-800 transition hover:border-accent-500 hover:text-accent-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button type="button" aria-label="Next testimonial" onClick={() => { advance(1); startTimer(); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-500 text-white transition hover:bg-accent-400">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {items.map((item, index) => <button key={item.id ?? index} type="button" onClick={() => { setSlideDirection(index >= current ? 1 : -1); setCurrent(index); startTimer(); }} aria-label={`Go to testimonial ${index + 1}`} aria-current={index === current ? 'true' : undefined} className={`h-2 rounded-full transition-all duration-300 ${index === current ? 'w-5 bg-accent-500' : 'w-2 bg-secondary-300 hover:bg-secondary-500'}`} />)}
        </div>
      </div>
    </section>
  );
}
