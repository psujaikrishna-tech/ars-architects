import { useEffect, useState } from 'react';
import { Menu, Star, X } from 'lucide-react';
import { BUSINESS } from '../data/business';

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Client Works', href: '#works' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#D6CBBD]/14 bg-[#0B0B0D]/90 backdrop-blur-md'
          : 'border-b border-[#D6CBBD]/8 bg-[#0B0B0D]/72'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        {/* Zone 1: Brand wordmark + verified rating */}
        <div className="flex min-w-0 items-center gap-5">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#ECE6DD] whitespace-nowrap shrink-0"
          >
            {BUSINESS.name}
          </a>
          <span className="hidden h-4 w-px bg-[#D6CBBD]/18 sm:inline-block" aria-hidden="true" />
          <a
            href="#reviews"
            className="hidden items-center gap-1.5 text-xs text-[#B8B0A5] transition-colors hover:text-[#ECE6DD] whitespace-nowrap shrink-0 sm:inline-flex"
            aria-label={`${BUSINESS.rating} out of 5 stars from ${BUSINESS.reviewCount} ${BUSINESS.reviewSource}`}
          >
            <Star
              className="h-3.5 w-3.5 fill-[#C8A97E] text-[#C8A97E]"
              aria-hidden="true"
            />
            <span className="font-mono-num font-medium text-[#ECE6DD]">
              {BUSINESS.rating}
            </span>
            <span aria-hidden="true" className="text-[#8A8379]">
              ·
            </span>
            <span>
              {BUSINESS.reviewCount} {BUSINESS.reviewSource}
            </span>
          </a>
        </div>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#B8B0A5] transition-colors hover:text-[#ECE6DD] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary glowing CTA button + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="cta-brass-glow inline-flex items-center justify-center rounded-md bg-[#C8A97E] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-all duration-200 hover:bg-[#D8BC94] whitespace-nowrap shrink-0 sm:text-sm"
          >
            Book Free Consultation
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6CBBD]/18 text-[#ECE6DD] transition-colors hover:bg-white/5 lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="border-t border-[#D6CBBD]/14 bg-[#0E0E12]/98 px-5 py-4 lg:hidden">
          <div className="mb-3 flex items-center gap-1.5 text-xs text-[#B8B0A5]">
            <Star
              className="h-3.5 w-3.5 fill-[#C8A97E] text-[#C8A97E]"
              aria-hidden="true"
            />
            <span className="font-mono-num font-medium text-[#ECE6DD]">
              {BUSINESS.rating}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {BUSINESS.reviewCount} {BUSINESS.reviewSource}
            </span>
          </div>
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center rounded-md px-2 text-sm font-medium text-[#ECE6DD] transition-colors hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
