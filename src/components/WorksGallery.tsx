import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { CLIENT_WORKS, type ClientWork, type WorkCategory } from '../data/business';

const CATEGORIES: WorkCategory[] = ['All', 'Residential', 'Commercial', 'Interiors'];

export function WorksGallery() {
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('All');
  const [lightboxWork, setLightboxWork] = useState<ClientWork | null>(null);
  const [showOriginalTone, setShowOriginalTone] = useState(false);

  const filteredWorks =
    activeCategory === 'All'
      ? CLIENT_WORKS
      : CLIENT_WORKS.filter((work) => work.category === activeCategory);

  useEffect(() => {
    if (!lightboxWork) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxWork(null);
      } else if (e.key === 'ArrowRight') {
        const idx = filteredWorks.findIndex((w) => w.id === lightboxWork.id);
        setLightboxWork(filteredWorks[(idx + 1) % filteredWorks.length]);
      } else if (e.key === 'ArrowLeft') {
        const idx = filteredWorks.findIndex((w) => w.id === lightboxWork.id);
        setLightboxWork(
          filteredWorks[(idx - 1 + filteredWorks.length) % filteredWorks.length]
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxWork, filteredWorks]);

  const navigateLightbox = (dir: -1 | 1) => {
    if (!lightboxWork || filteredWorks.length <= 1) return;
    const idx = filteredWorks.findIndex((w) => w.id === lightboxWork.id);
    const nextIdx = (idx + dir + filteredWorks.length) % filteredWorks.length;
    setLightboxWork(filteredWorks[nextIdx]);
  };

  return (
    <section
      id="works"
      className="relative border-t border-[#D6CBBD]/10 bg-[#0E0E11] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C8A97E]">Client Works</p>
            <h2
              className="font-display mt-3 text-3xl font-medium tracking-tight text-[#ECE6DD] sm:text-4xl lg:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Selected architectural elevations, interiors, and civic portals.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#B8B0A5]">
              Actual past works and 3D visualizations designed by ASR Architects &
              Designers. Click any frame to inspect the full-resolution artwork.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category filter segmented control */}
            <div
              className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#D6CBBD]/14 bg-[#131317] p-1"
              role="group"
              aria-label="Filter client works by category"
            >
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === category
                      ? 'bg-[#C8A97E] text-[#0B0B0D]'
                      : 'text-[#B8B0A5] hover:bg-white/5 hover:text-[#ECE6DD]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Balanced asymmetric showcase grid displaying all 4 real project photos */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {filteredWorks.map((work) => {
            const isWide = activeCategory === 'All' && work.aspect === 'wide';
            return (
              <article
                key={work.id}
                className={`group flex flex-col overflow-hidden rounded-lg border border-[#D6CBBD]/14 bg-[#131317] transition-colors duration-200 hover:border-[#C8A97E]/45 ${
                  activeCategory === 'All'
                    ? isWide
                      ? 'lg:col-span-7'
                      : 'lg:col-span-5'
                    : 'lg:col-span-6'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowOriginalTone(false);
                    setLightboxWork(work);
                  }}
                  className={`relative block w-full overflow-hidden text-left focus-visible:outline-none ${
                    activeCategory === 'All' ? 'aspect-[16/10] lg:h-[360px] lg:aspect-auto' : 'aspect-[16/10]'
                  }`}
                  aria-label={`Inspect ${work.title}`}
                >
                  <img
                    src={work.imageSrc}
                    alt={work.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    style={{
                      filter: 'contrast(1.04) saturate(0.88) brightness(0.92) sepia(0.06)',
                    }}
                  />
                  {/* Subtle warm-obsidian color wash for visual harmony across the gallery */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#14110D]/14 transition-opacity duration-300 group-hover:opacity-0"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/80 via-[#0B0B0D]/15 to-transparent"
                  />
                  <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-[#0B0B0D]/72 text-[#ECE6DD] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="font-mono-num text-[11px] text-[#C8A97E]">
                        {work.index}. {work.category}
                      </span>
                      <h3 className="font-display mt-0.5 text-2xl font-medium text-[#ECE6DD]">
                        {work.title}
                      </h3>
                    </div>
                  </div>
                </button>

                <div className="flex items-center justify-between gap-4 border-t border-[#D6CBBD]/10 px-5 py-3.5 text-xs">
                  <span className="truncate text-[#B8B0A5]">{work.subtitle}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOriginalTone(false);
                      setLightboxWork(work);
                    }}
                    className="font-medium text-[#C8A97E] transition-colors hover:text-[#D8BC94] whitespace-nowrap shrink-0"
                  >
                    View
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Full-size architectural lightbox viewer */}
      {lightboxWork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxWork.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={() => setLightboxWork(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#D6CBBD]/20 bg-[#131317]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#D6CBBD]/12 px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-mono-num text-[11px] text-[#C8A97E]">
                  {lightboxWork.index} · {lightboxWork.category}
                </p>
                <h3 className="font-display truncate text-xl font-medium text-[#ECE6DD]">
                  {lightboxWork.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowOriginalTone((prev) => !prev)}
                  className="rounded-md border border-[#D6CBBD]/18 px-3 py-1.5 text-xs font-medium text-[#ECE6DD] transition-colors hover:bg-white/5 whitespace-nowrap"
                >
                  {showOriginalTone ? 'Original color' : 'Studio grade'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxWork(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D6CBBD]/18 text-[#ECE6DD] transition-colors hover:bg-white/5"
                  aria-label="Close lightbox"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#0B0B0D] p-2 sm:p-4">
              <img
                src={lightboxWork.imageSrc}
                alt={lightboxWork.imageAlt}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full rounded-sm object-contain transition-all duration-300"
                style={
                  showOriginalTone
                    ? undefined
                    : { filter: 'contrast(1.04) saturate(0.9) brightness(0.95) sepia(0.05)' }
                }
              />

              {filteredWorks.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    aria-label="Previous project"
                    className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-[#0B0B0D]/80 text-[#ECE6DD] transition-colors hover:border-[#C8A97E]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    aria-label="Next project"
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-[#0B0B0D]/80 text-[#ECE6DD] transition-colors hover:border-[#C8A97E]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-[#D6CBBD]/12 px-5 py-3 text-xs text-[#B8B0A5]">
              {lightboxWork.subtitle}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
