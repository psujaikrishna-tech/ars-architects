import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Grid2X2, Rows3, Star, X } from 'lucide-react';
import { BUSINESS, CLIENT_REVIEWS, type ClientReviewItem } from '../data/business';

export function TestimonialsSection() {
  const [layout, setLayout] = useState<'grid' | 'carousel'>('grid');
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxReview, setLightboxReview] = useState<ClientReviewItem | null>(null);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % CLIENT_REVIEWS.length);
  };

  return (
    <section
      id="reviews"
      className="relative border-t border-[#D6CBBD]/10 bg-[#0B0B0D] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Verified aggregate proof header */}
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-[#D6CBBD]/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C8A97E]">Client Reviews</p>
            <h2
              className="font-display mt-3 text-3xl font-medium tracking-tight text-[#ECE6DD] sm:text-4xl lg:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Verified ratings from clients across Chennai.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8B0A5]">
              Authentic Google review screenshots color-toned and framed to harmonize
              with our obsidian and brass studio palette.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-3xl font-semibold text-[#ECE6DD]">
                  {BUSINESS.rating}
                </span>
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${
                        n <= 4
                          ? 'fill-[#C8A97E] text-[#C8A97E]'
                          : 'fill-[#C8A97E]/70 text-[#C8A97E]'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-1 text-xs text-[#8A8379]">
                {BUSINESS.reviewCount} {BUSINESS.reviewSource}
              </p>
            </div>

            <span
              className="hidden h-10 w-px bg-[#D6CBBD]/16 sm:inline-block"
              aria-hidden="true"
            />

            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono-num text-3xl font-semibold text-[#ECE6DD]">
                  {BUSINESS.secondaryRating}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#8A8379]">
                {BUSINESS.secondarySource} · {BUSINESS.secondaryVotes} votes
              </p>
            </div>
          </div>
        </div>

        {/* Layout switch & carousel navigation */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#D6CBBD]/14 bg-[#131317] p-1">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layout === 'grid'
                  ? 'bg-[#C8A97E] text-[#0B0B0D]'
                  : 'text-[#B8B0A5] hover:bg-white/5 hover:text-[#ECE6DD]'
              }`}
            >
              <Grid2X2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid view</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('carousel')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layout === 'carousel'
                  ? 'bg-[#C8A97E] text-[#0B0B0D]'
                  : 'text-[#B8B0A5] hover:bg-white/5 hover:text-[#ECE6DD]'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Carousel</span>
            </button>
          </div>

          {layout === 'carousel' && (
            <div className="flex items-center gap-2">
              <span className="font-mono-num mr-2 text-xs text-[#8A8379]">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(CLIENT_REVIEWS.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous review"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6CBBD]/16 bg-[#131317] text-[#ECE6DD] transition-colors hover:border-[#C8A97E]/50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next review"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6CBBD]/16 bg-[#131317] text-[#ECE6DD] transition-colors hover:border-[#C8A97E]/50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Color-harmonized real Google Review screenshot cards */}
        {layout === 'grid' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {CLIENT_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#D6CBBD]/16 bg-[#131317] transition-colors duration-200 hover:border-[#C8A97E]/45"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#D6CBBD]/10 px-5 py-3.5 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-mono-num text-[#C8A97E]">
                      {review.index}.
                    </span>
                    <span className="truncate font-medium text-[#ECE6DD]">
                      {review.author}
                    </span>
                    <span aria-hidden="true" className="text-[#8A8379]">
                      ·
                    </span>
                    <span className="text-[#8A8379]">{review.date}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="flex items-center gap-0.5" aria-label={`${review.rating} stars`}>
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-[#C8A97E] text-[#C8A97E]"
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>
                </div>

                {/* Color-graded screenshot container cleanly hiding the bottom "Hover to react" bar */}
                <button
                  type="button"
                  onClick={() => setLightboxReview(review)}
                  className="relative block w-full flex-1 overflow-hidden bg-[#171614] p-4 text-left sm:p-5"
                  aria-label={`View full review screenshot from ${review.author}`}
                >
                  {/* Subtle architectural grid backdrop inside the card matte */}
                  <div
                    aria-hidden="true"
                    className="arch-grid-bg pointer-events-none absolute inset-0 opacity-60"
                  />

                  <div
                    className={`relative w-full overflow-hidden rounded-md border border-[#C8A97E]/18 bg-[#1E1D1B] ${
                      review.hasAttachment ? 'aspect-[16/7.1]' : 'aspect-[16/4.25]'
                    }`}
                  >
                    <img
                      src={review.screenshotSrc}
                      alt={review.screenshotAlt}
                      referrerPolicy="no-referrer"
                      className="h-[118%] w-full object-cover object-top"
                      style={{
                        // Soften cool Google dark-gray toward warm obsidian & muted champagne tones
                        filter:
                          'brightness(0.9) contrast(1.12) sepia(0.14) saturate(0.86)',
                      }}
                    />
                    {/* Warm brass edge harmony wash */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(200,169,126,0.06) 0%, rgba(19,19,23,0) 55%, rgba(11,11,13,0.18) 100%)',
                      }}
                    />
                  </div>

                  <span className="absolute right-6 top-6 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#0B0B0D]/80 text-[#ECE6DD] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>

                <div className="flex items-center justify-between gap-4 border-t border-[#D6CBBD]/10 px-5 py-3 text-xs text-[#8A8379]">
                  <span>
                    {review.sourceLabel} · {review.meta}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxReview(review)}
                    className="font-medium text-[#C8A97E] transition-colors hover:text-[#D8BC94] whitespace-nowrap shrink-0"
                  >
                    Inspect original
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#D6CBBD]/16 bg-[#131317]">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {CLIENT_REVIEWS.map((review) => (
                <div
                  key={review.id}
                  className="arch-grid-bg flex w-full shrink-0 flex-col items-center justify-center p-6 sm:p-10"
                >
                  <div className="mb-4 flex w-full max-w-3xl items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[#C8A97E]">
                        {review.index}.
                      </span>
                      <span className="font-medium text-[#ECE6DD]">
                        {review.author}
                      </span>
                      <span aria-hidden="true" className="text-[#8A8379]">
                        ·
                      </span>
                      <span className="text-[#8A8379]">{review.date}</span>
                    </div>
                    <span className="text-[#8A8379]">{review.meta}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxReview(review)}
                    className={`relative w-full max-w-3xl overflow-hidden rounded-md border border-[#C8A97E]/25 bg-[#1E1D1B] ${
                      review.hasAttachment ? 'aspect-[16/7.1]' : 'aspect-[16/4.25]'
                    }`}
                  >
                    <img
                      src={review.screenshotSrc}
                      alt={review.screenshotAlt}
                      referrerPolicy="no-referrer"
                      className="h-[118%] w-full object-cover object-top"
                      style={{
                        filter:
                          'brightness(0.9) contrast(1.12) sepia(0.14) saturate(0.86)',
                      }}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Original review screenshot lightbox */}
      {lightboxReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Review by ${lightboxReview.author}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={() => setLightboxReview(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-lg border border-[#D6CBBD]/20 bg-[#131317]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D6CBBD]/12 px-5 py-3.5">
              <div>
                <p className="font-mono-num text-[11px] text-[#C8A97E]">
                  {lightboxReview.sourceLabel}
                </p>
                <h3 className="font-display text-xl font-medium text-[#ECE6DD]">
                  {lightboxReview.author} — {lightboxReview.date}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxReview(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D6CBBD]/18 text-[#ECE6DD] transition-colors hover:bg-white/5"
                aria-label="Close review preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#0B0B0D] p-4">
              <img
                src={lightboxReview.screenshotSrc}
                alt={lightboxReview.screenshotAlt}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[70vh] w-auto max-w-full rounded-sm object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
