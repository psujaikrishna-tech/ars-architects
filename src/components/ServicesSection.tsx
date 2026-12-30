import { useState, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowUpRight,
  Box,
  Building2,
  Compass,
  Hammer,
  Home,
  Layers,
} from 'lucide-react';
import {
  ARCHITECTURAL_SERVICES,
  type ArchitecturalService,
  type ServiceId,
} from '../data/business';

const SERVICE_ICONS: Record<ServiceId, ReactNode> = {
  residential: <Home className="h-5 w-5" aria-hidden="true" />,
  commercial: <Building2 className="h-5 w-5" aria-hidden="true" />,
  interiors: <Layers className="h-5 w-5" aria-hidden="true" />,
  planning: <Compass className="h-5 w-5" aria-hidden="true" />,
  elevation: <Box className="h-5 w-5" aria-hidden="true" />,
  renovation: <Hammer className="h-5 w-5" aria-hidden="true" />,
};

interface TiltServiceCardProps {
  service: ArchitecturalService;
  onSelect: (serviceLabel: string) => void;
}

function TiltServiceCard({ service, onSelect }: TiltServiceCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 7,
      rotateY: (x - 0.5) * 9,
      glowX: x * 100,
      glowY: y * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(service.shortLabel)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`,
        transition: tilt.active
          ? 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-lg border border-[#D6CBBD]/14 bg-[#131317] p-7 text-left hover:border-[#C8A97E]/45 ${
        service.span === 'wide' ? 'md:col-span-2' : 'md:col-span-1'
      }`}
    >
      {/* Subtle pointer-tracking specular wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(200,169,126,0.12), transparent 65%)`,
        }}
      />

      <div className="relative z-10 w-full">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[#C8A97E]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#C8A97E]/25 bg-[#C8A97E]/8">
              {SERVICE_ICONS[service.id]}
            </span>
            <span className="font-mono-num text-xs tracking-wider text-[#8A8379]">
              {service.index}.
            </span>
          </div>
          <ArrowUpRight
            className="h-4 w-4 text-[#8A8379] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C8A97E]"
            aria-hidden="true"
          />
        </div>

        <h3 className="font-display text-2xl font-medium tracking-tight text-[#ECE6DD] sm:text-[1.75rem]">
          {service.title}
        </h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#B8B0A5] sm:text-[15px]">
          {service.description}
        </p>
      </div>

      <div className="relative z-10 mt-8 border-t border-[#D6CBBD]/10 pt-4">
        <p className="text-xs text-[#8A8379]">{service.deliverables}</p>
      </div>
    </button>
  );
}

interface ServicesSectionProps {
  onSelectService: (serviceLabel: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative border-t border-[#D6CBBD]/10 bg-[#0B0B0D] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C8A97E]">
              Architectural Disciplines
            </p>
            <h2
              className="font-display mt-3 text-3xl font-medium tracking-tight text-[#ECE6DD] sm:text-4xl lg:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Spatial design structured around light, site, and permanence.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#B8B0A5]">
            Select any discipline below to pre-fill your consultation brief and start
            a direct WhatsApp conversation with our Kolathur studio.
          </p>
        </div>

        {/* Asymmetric bento layout with 3D perspective tilt cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {ARCHITECTURAL_SERVICES.map((service) => (
            <TiltServiceCard
              key={service.id}
              service={service}
              onSelect={onSelectService}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
