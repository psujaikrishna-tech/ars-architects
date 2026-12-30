/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ArrowDownRight, MapPin, Phone, Star } from 'lucide-react';
import { ARCHITECTURAL_SERVICES, BUSINESS } from './data/business';
import { Header } from './components/Header';
import { HeroScene3D } from './components/HeroScene3D';
import { ServicesSection } from './components/ServicesSection';
import { WorksGallery } from './components/WorksGallery';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ConsultationSection } from './components/ConsultationSection';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedService, setSelectedService] = useState<string>(
    ARCHITECTURAL_SERVICES[0].shortLabel
  );

  const handleSelectService = (serviceLabel: string) => {
    setSelectedService(serviceLabel);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#0B0B0D] text-[#ECE6DD]">
      <Header />

      <main>
        {/* Full-bleed interactive 3D architectural hero */}
        <section className="relative flex min-h-[100svh] w-full items-center overflow-hidden pt-16">
          <HeroScene3D />

          <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center px-5 pb-28 pt-14 lg:px-8">
            <div className="pointer-events-auto max-w-xl">
              <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs text-[#B8B0A5]">
                <span className="inline-flex items-center gap-1.5 text-[#ECE6DD]">
                  <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  <span>{BUSINESS.shortLocation}, Tamil Nadu</span>
                </span>
                <span aria-hidden="true" className="text-[#8A8379]">
                  ·
                </span>
                <span>{BUSINESS.hours}</span>
              </div>

              <h1
                className="font-display text-[clamp(2.85rem,5.4vw,4.75rem)] font-medium leading-[1.03] tracking-tight text-[#ECE6DD]"
                style={{ textWrap: 'balance' }}
              >
                {BUSINESS.name}
              </h1>

              <p className="mt-5 max-w-md text-base leading-relaxed text-[#C6BEB2] sm:text-[17px]">
                Thoughtful residential, commercial, and interior architecture in
                Chennai—shaped by proportion, natural light, and disciplined floor
                planning.
              </p>

              {/* Verified ratings strip — unboxed inline metadata */}
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[#D6CBBD]/14 py-4 text-xs text-[#B8B0A5]">
                <div className="flex items-center gap-1.5">
                  <Star
                    className="h-3.5 w-3.5 fill-[#C8A97E] text-[#C8A97E]"
                    aria-hidden="true"
                  />
                  <span className="font-mono-num text-sm font-medium text-[#ECE6DD]">
                    {BUSINESS.rating}
                  </span>
                  <span aria-hidden="true" className="text-[#8A8379]">
                    ·
                  </span>
                  <span>
                    {BUSINESS.reviewCount} {BUSINESS.reviewSource}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono-num text-sm font-medium text-[#ECE6DD]">
                    {BUSINESS.secondaryRating}
                  </span>
                  <span aria-hidden="true" className="text-[#8A8379]">
                    ·
                  </span>
                  <span>
                    {BUSINESS.secondarySource} ({BUSINESS.secondaryVotes} votes)
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  className="cta-brass-glow inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#C8A97E] px-6 text-sm font-semibold text-[#0B0B0D] transition-all duration-200 hover:bg-[#D8BC94] whitespace-nowrap shrink-0"
                >
                  <span>Book Free Consultation</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href={`tel:${BUSINESS.phoneTel}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#D6CBBD]/24 bg-[#131317]/80 px-5 text-sm font-medium text-[#ECE6DD] transition-colors hover:border-[#C8A97E]/50 hover:bg-[#18181D] whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                  <span className="font-mono-num">{BUSINESS.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <ServicesSection onSelectService={handleSelectService} />
        <WorksGallery />
        <TestimonialsSection />
        <ConsultationSection selectedService={selectedService} />
      </main>

      <Footer />
    </div>
  );
}
