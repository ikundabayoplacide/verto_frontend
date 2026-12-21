export function AboutPartners({ partners: items }: { partners?: any[] }) {
  if (!items?.length) return null;
  return (
    <section className="py-8 bg-white border-t border-secondary-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-12" data-reveal>
          <span className="flex items-center justify-center gap-3 mb-4">
            <span aria-hidden="true" className="w-8 h-px bg-accent-500" />
            <span className="text-xs font-bold text-accent-600 uppercase tracking-[0.2em]">Trusted By</span>
            <span aria-hidden="true" className="w-8 h-px bg-accent-500" />
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-primary-900 uppercase tracking-tight leading-[0.95]">
            Our <span className="text-accent-500">Partners</span>
          </h2>
          <p className="mt-4 text-secondary-500 text-sm max-w-xl mx-auto leading-relaxed">
            We collaborate with leading institutions, regulators, and development organisations across Rwanda and East Africa.
          </p>
        </div>

        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]" data-reveal>
          <div className="partner-marquee flex w-max gap-4 sm:gap-6">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 gap-4 sm:gap-6" aria-hidden={copy === 1}>
                {items.map((p, index) => (
                  <div
                    key={`${p.id ?? p.name}-${index}`}
                    className="flex h-[132px] w-[180px] shrink-0 items-center justify-center"
                  >
                    {p.website ? (
                      <a
                        href={/^(https?:)?\/\//i.test(p.website) ? p.website : `https://${p.website}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Visit ${p.name} website`}
                        tabIndex={copy === 0 ? 0 : -1}
                      >
                        <img src={p.logo} alt={copy === 0 ? p.name : ''} className="max-h-20 max-w-full object-contain" />
                      </a>
                    ) : (
                      <img src={p.logo} alt={copy === 0 ? p.name : ''} className="max-h-20 max-w-full object-contain" />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
