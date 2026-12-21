import { useGetCoreValuesQuery } from '../../app/api';
import { useState } from 'react';

const DEFAULT_REASONS = [
  {
    num: '01',
    title: 'Integrity',
    desc: 'We operate with the highest ethical standards, ensuring every client relationship is built on trust and transparency.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Proven Results',
    desc: 'Over Rwf 1 billion raised for clients across green finance, capital markets, and private sector growth.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Multidisciplinary Team',
    desc: 'Corporate finance experts, asset managers, private equity specialists, and ESG advisors — all under one roof.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Regional Reach',
    desc: 'Active across Rwanda and the broader East African region, with partnerships spanning Africa 50, FONERWA, and the Rwanda Stock Exchange.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

const REASON_ICONS = DEFAULT_REASONS.map(r => r.icon);

export function WhyUs() {
  const { data: apiValues = [] } = useGetCoreValuesQuery();
  const [active, setActive] = useState(0);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const items = apiValues.length
    ? apiValues.map((v, i) => ({
        num: String(i + 1).padStart(2, '0'),
        title: v.title,
        desc: v.description,
        icon: REASON_ICONS[i % REASON_ICONS.length],
      }))
    : DEFAULT_REASONS;

  return (
    <section id="why-us" className="relative  bg-secondary-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mt-6 mb-4 lg:px-10 relative">
        <div>
          <span data-reveal className="flex items-center gap-3 mb-4">
            <span aria-hidden="true" className="w-8 h-px bg-accent-500" />
            <span className="text-xs font-bold text-accent-600 uppercase tracking-[0.2em]">Why Choose Us</span>
          </span>
          <h2 data-reveal className="text-4xl md:text-5xl font-black text-primary-900 uppercase tracking-tight leading-[0.95] mb-14">
            The Difference Is <span className="text-accent-500">In Our Expertise</span>
          </h2>
        </div>

        <div
          className="relative h-[400px] overflow-hidden touch-pan-y [perspective:1100px] sm:h-[420px]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Why choose Verto"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') setActive((current) => (current + 1) % items.length);
            if (event.key === 'ArrowLeft') setActive((current) => (current - 1 + items.length) % items.length);
          }}
          onPointerDown={(event) => setDragStart(event.clientX)}
          onPointerUp={(event) => {
            if (dragStart !== null && Math.abs(event.clientX - dragStart) > 40) {
              setActive((current) => (current + (event.clientX < dragStart ? 1 : -1) + items.length) % items.length);
            }
            setDragStart(null);
          }}
          onPointerCancel={() => setDragStart(null)}
        >
          {items.map((r, index) => {
            let distance = index - active;
            if (distance > items.length / 2) distance -= items.length;
            if (distance < -items.length / 2) distance += items.length;
            const visible = Math.abs(distance) <= 1;
            return (
              <article
                key={r.num}
                aria-hidden={!visible}
                className="absolute left-1/2 top-1/2 flex w-[min(84vw,350px)] flex-col gap-5 rounded-2xl border border-secondary-200 bg-white p-6 shadow-xl transition-[transform,opacity,filter] duration-500 ease-out sm:w-[350px] sm:p-7"
                style={{
                  transform: `translate(-50%, -50%) translateX(${distance * 380}px) rotateY(${distance * -20}deg) scale(${distance === 0 ? 1 : 0.82})`,
                  opacity: visible ? (distance === 0 ? 1 : 0.58) : 0,
                  filter: distance === 0 ? 'none' : 'brightness(.85)',
                  borderColor: distance === 0 ? undefined : 'transparent',
                  boxShadow: distance === 0 ? undefined : 'none',
                  zIndex: 10 - Math.abs(distance),
                  pointerEvents: distance === 0 ? 'auto' : 'none',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-accent-100 bg-accent-50 text-accent-600">{r.icon}</div>
                  <span className="text-3xl font-black tabular-nums text-secondary-200">{r.num}</span>
                </div>
                <div>
                  <h3 className="mb-2 text-base font-black uppercase tracking-wide text-primary-900">{r.title}</h3>
                  <p className="text-justify text-sm leading-relaxed text-secondary-600 [text-justify:inter-word] [word-spacing:-0.025em]">{r.desc}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-center gap-5">
          <button type="button" onClick={() => setActive((current) => (current - 1 + items.length) % items.length)} aria-label="Previous reason" className="grid h-10 w-10 place-items-center rounded-full border border-secondary-300 text-primary-800 transition hover:border-accent-500 hover:text-accent-600">‹</button>
          <div className="flex gap-2">
            {items.map((r, index) => <button key={r.num} type="button" onClick={() => setActive(index)} aria-label={`Show ${r.title}`} aria-current={index === active ? 'true' : undefined} className={`h-2 rounded-full transition-all ${index === active ? 'w-6 bg-accent-500' : 'w-2 bg-secondary-300 hover:bg-secondary-500'}`} />)}
          </div>
          <button type="button" onClick={() => setActive((current) => (current + 1) % items.length)} aria-label="Next reason" className="grid h-10 w-10 place-items-center rounded-full border border-secondary-300 text-primary-800 transition hover:border-accent-500 hover:text-accent-600">›</button>
        </div>
      </div>
    </section>
  );
}
