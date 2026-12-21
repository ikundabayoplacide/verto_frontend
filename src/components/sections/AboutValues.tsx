import { useState } from 'react';

const DEFAULT_ICONS = [
  <svg key="integrity" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  <svg key="excellence" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  <svg key="partnership" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20H7m10 0v-2a5 5 0 00-10 0v2m10 0h5v-2a3 3 0 00-5.4-1.8M7 20H2v-2a3 3 0 015.4-1.8M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  <svg key="impact" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" /></svg>,
];

function wrap(index: number, length: number) {
  return ((index % length) + length) % length;
}

export function AboutValues({ values }: { values?: any[] }) {
  const [active, setActive] = useState(0);
  const [dragStart, setDragStart] = useState<number | null>(null);
  if (!values?.length) return null;

  const move = (step: number) => setActive((current) => wrap(current + step, values.length));

  return (
    <section className="relative overflow-hidden bg-primary-900 py-8">
      <div className="pointer-events-none absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-4 text-center">
          <span className="mb-4 flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent-400" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent-400">What Drives Us</span>
            <span aria-hidden="true" className="h-px w-8 bg-accent-400" />
          </span>
          <h2 className="text-4xl font-black uppercase leading-[0.95] tracking-tight text-white md:text-5xl">Our Core <span className="text-accent-400">Values</span></h2>
        </div>

        <div
          className="relative h-[400px] overflow-hidden touch-pan-y [perspective:1100px] sm:h-[420px]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Our core values"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') move(1);
            if (event.key === 'ArrowLeft') move(-1);
          }}
          onPointerDown={(event) => setDragStart(event.clientX)}
          onPointerUp={(event) => {
            if (dragStart !== null && Math.abs(event.clientX - dragStart) > 40) move(event.clientX < dragStart ? 1 : -1);
            setDragStart(null);
          }}
          onPointerCancel={() => setDragStart(null)}
        >
          {values.map((value, index) => {
            let distance = index - active;
            if (distance > values.length / 2) distance -= values.length;
            if (distance < -values.length / 2) distance += values.length;
            const visible = Math.abs(distance) <= 1;
            return (
              <article
                key={value.id ?? value.title}
                aria-hidden={!visible}
                className="absolute left-1/2 top-1/2 w-[min(84vw,350px)] rounded-2xl border border-primary-700 bg-primary-800/90 p-6 shadow-xl transition-[transform,opacity,filter] duration-500 ease-out sm:w-[350px] sm:p-7"
                style={{
                  transform: `translate(-50%, -50%) translateX(${distance * 380}px) rotateY(${distance * -20}deg) scale(${distance === 0 ? 1 : 0.82})`,
                  opacity: visible ? (distance === 0 ? 1 : 0.58) : 0,
                  filter: distance === 0 ? 'none' : 'brightness(.72)',
                  borderColor: distance === 0 ? undefined : 'transparent',
                  boxShadow: distance === 0 ? undefined : 'none',
                  zIndex: 10 - Math.abs(distance),
                  pointerEvents: distance === 0 ? 'auto' : 'none',
                }}
              >
                <span className="absolute right-6 top-6 text-xs font-black tracking-widest text-accent-400">{String(index + 1).padStart(2, '0')}</span>
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-700 text-primary-300">{DEFAULT_ICONS[index % DEFAULT_ICONS.length]}</div>
                <h3 className="mb-3 text-lg font-bold text-white">{value.title}</h3>
                <p className="text-justify text-sm leading-relaxed text-secondary-300 [text-justify:inter-word] [word-spacing:-0.025em]">{value.description}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-center gap-5">
          <button type="button" onClick={() => move(-1)} aria-label="Previous value" className="grid h-10 w-10 place-items-center rounded-full border border-primary-700 text-white transition hover:border-accent-400 hover:text-accent-400">‹</button>
          <div className="flex gap-2" aria-label={`Value ${active + 1} of ${values.length}`}>
            {values.map((value, index) => <button key={value.id ?? value.title} type="button" onClick={() => setActive(index)} aria-label={`Show ${value.title}`} aria-current={index === active ? 'true' : undefined} className={`h-2 rounded-full transition-all ${index === active ? 'w-6 bg-accent-400' : 'w-2 bg-primary-600 hover:bg-primary-400'}`} />)}
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next value" className="grid h-10 w-10 place-items-center rounded-full border border-primary-700 text-white transition hover:border-accent-400 hover:text-accent-400">›</button>
        </div>
      </div>
    </section>
  );
}
