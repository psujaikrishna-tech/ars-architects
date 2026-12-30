import { BUSINESS } from '../data/business';

export function Footer() {
  return (
    <footer className="border-t border-[#D6CBBD]/12 bg-[#0B0B0D] py-12">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 md:flex-row md:items-end lg:px-8">
        <div className="max-w-lg">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#ECE6DD]"
          >
            {BUSINESS.name}
          </a>
          <p className="mt-2 text-xs leading-relaxed text-[#8A8379]">
            {BUSINESS.address}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#B8B0A5]">
            <a
              href={`tel:${BUSINESS.phoneTel}`}
              className="font-mono-num transition-colors hover:text-[#C8A97E]"
            >
              {BUSINESS.phoneDisplay}
            </a>
            <span aria-hidden="true" className="text-[#8A8379]">
              ·
            </span>
            <a
              href={`mailto:${BUSINESS.email}`}
              className="transition-colors hover:text-[#C8A97E]"
            >
              {BUSINESS.email}
            </a>
            <span aria-hidden="true" className="text-[#8A8379]">
              ·
            </span>
            <span>{BUSINESS.hours}</span>
            <span aria-hidden="true" className="text-[#8A8379]">
              ·
            </span>
            <span>
              {BUSINESS.rating} ★ ({BUSINESS.reviewCount} {BUSINESS.reviewSource})
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-4 md:items-end">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs text-[#B8B0A5]"
          >
            <a href="#services" className="transition-colors hover:text-[#ECE6DD]">
              Services
            </a>
            <a href="#works" className="transition-colors hover:text-[#ECE6DD]">
              Client Works
            </a>
            <a href="#reviews" className="transition-colors hover:text-[#ECE6DD]">
              Reviews
            </a>
            <a href="#contact" className="transition-colors hover:text-[#ECE6DD]">
              Contact
            </a>
          </nav>
          <p className="text-xs text-[#6B655D]">
            © {new Date().getFullYear()} {BUSINESS.name}. {BUSINESS.shortLocation}.
          </p>
        </div>
      </div>
    </footer>
  );
}
