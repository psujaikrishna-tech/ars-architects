import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ARCHITECTURAL_SERVICES, BUSINESS } from '../data/business';

interface ConsultationSectionProps {
  selectedService: string;
}

export function ConsultationSection({ selectedService }: ConsultationSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(
    selectedService || ARCHITECTURAL_SERVICES[0].shortLabel
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedService) {
      setProjectType(selectedService);
      setSubmitted(false);
    }
  }, [selectedService]);

  const formattedMessage = useMemo(() => {
    const lines = [
      `Hello ${BUSINESS.name}, I would like to book a free architectural consultation.`,
      `Name: ${name.trim() || '[Your Name]'}`,
      `Phone: ${phone.trim() || '[Your Phone]'}`,
      `Project Type: ${projectType}`,
    ];
    if (notes.trim()) {
      lines.push(`Site / Project Notes: ${notes.trim()}`);
    }
    return lines.join('\n');
  }, [name, phone, projectType, notes]);

  const whatsappHref = useMemo(
    () =>
      `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(
        formattedMessage
      )}`,
    [formattedMessage]
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your name so we can address your inquiry.');
      setSubmitted(false);
      return;
    }
    if (digitsOnly.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      setSubmitted(false);
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-[#D6CBBD]/10 bg-[#0E0E11] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left column: Verified studio details & direct contact */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#C8A97E]">
                Consultation & Studio
              </p>
              <h2
                className="font-display mt-3 text-3xl font-medium tracking-tight text-[#ECE6DD] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                Begin your architectural brief with a direct call or WhatsApp message.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#B8B0A5] sm:text-[15px]">
                Share your project type and contact number to prepare a formatted
                consultation request for {BUSINESS.name} in {BUSINESS.shortLocation}.
              </p>
            </div>

            <div className="space-y-6 border-t border-[#D6CBBD]/14 pt-8">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#8A8379]">Studio Address</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#ECE6DD]">
                    {BUSINESS.address}
                  </p>
                  <a
                    href={BUSINESS.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A97E] hover:text-[#D8BC94]"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#8A8379]">Phone</p>
                  <a
                    href={`tel:${BUSINESS.phoneTel}`}
                    className="font-mono-num mt-1 block text-lg font-medium text-[#ECE6DD] transition-colors hover:text-[#C8A97E]"
                  >
                    {BUSINESS.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#8A8379]">Email</p>
                  <a
                    href={`mailto:${BUSINESS.email}`}
                    className="mt-1 block text-sm font-medium text-[#ECE6DD] transition-colors hover:text-[#C8A97E]"
                  >
                    {BUSINESS.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#8A8379]">Hours</p>
                  <p className="mt-1 text-sm text-[#ECE6DD]">{BUSINESS.hours}</p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={`tel:${BUSINESS.phoneTel}`}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#C8A97E]/45 bg-[#C8A97E]/10 px-6 text-sm font-semibold text-[#ECE6DD] transition-colors hover:bg-[#C8A97E]/18 sm:w-auto"
                >
                  <Phone className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                  <span>Call Now · {BUSINESS.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Interactive Consultation & WhatsApp Lead Capture Form */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-lg border border-[#D6CBBD]/16 bg-[#131317] p-6 sm:p-9">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#ECE6DD]">
                    Book Free Consultation
                  </h3>
                  <p className="mt-1 text-xs text-[#8A8379]">
                    Formats your inquiry directly for WhatsApp ({BUSINESS.phoneDisplay}).
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-xs font-medium text-[#B8B0A5]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (submitted) setSubmitted(false);
                      }}
                      placeholder="Enter your name"
                      required
                      className="h-11 w-full rounded-md border border-[#D6CBBD]/18 bg-[#0B0B0D] px-3.5 text-sm text-[#ECE6DD] placeholder-[#6B655D] transition-colors focus:border-[#C8A97E] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-medium text-[#B8B0A5]">
                      Phone Number
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (submitted) setSubmitted(false);
                      }}
                      placeholder="e.g. 98400 00000"
                      required
                      className="font-mono-num h-11 w-full rounded-md border border-[#D6CBBD]/18 bg-[#0B0B0D] px-3.5 text-sm text-[#ECE6DD] placeholder-[#6B655D] transition-colors focus:border-[#C8A97E] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-xs font-medium text-[#B8B0A5]">
                    Project Type
                  </span>
                  <select
                    value={projectType}
                    onChange={(e) => {
                      setProjectType(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    className="h-11 w-full rounded-md border border-[#D6CBBD]/18 bg-[#0B0B0D] px-3.5 text-sm text-[#ECE6DD] transition-colors focus:border-[#C8A97E] focus:outline-none"
                  >
                    {ARCHITECTURAL_SERVICES.map((service) => (
                      <option
                        key={service.id}
                        value={service.shortLabel}
                        className="bg-[#131317] text-[#ECE6DD]"
                      >
                        {service.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-medium text-[#B8B0A5]">
                    Plot Location or Brief (Optional)
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="Share approximate plot size, neighborhood, or timeline"
                    className="w-full rounded-md border border-[#D6CBBD]/18 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#ECE6DD] placeholder-[#6B655D] transition-colors focus:border-[#C8A97E] focus:outline-none"
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-md border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {!submitted ? (
                    <button
                      type="submit"
                      className="cta-brass-glow inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#C8A97E] px-6 text-sm font-semibold text-[#0B0B0D] transition-all duration-200 hover:bg-[#D8BC94] sm:flex-initial"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Prepare WhatsApp Inquiry</span>
                    </button>
                  ) : (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cta-brass-glow inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#C8A97E] px-6 text-sm font-semibold text-[#0B0B0D] transition-all duration-200 hover:bg-[#D8BC94] sm:flex-initial"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Open in WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#D6CBBD]/18 px-4 text-xs font-medium text-[#B8B0A5] transition-colors hover:bg-white/5 hover:text-[#ECE6DD]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Formatted WhatsApp message preview */}
              <div className="mt-8 border-t border-[#D6CBBD]/12 pt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#8A8379]">
                    {submitted
                      ? 'Ready to send — click “Open in WhatsApp” above'
                      : 'WhatsApp Message Preview'}
                  </span>
                  {submitted && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#C8A97E]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Validated</span>
                    </span>
                  )}
                </div>
                <pre className="whitespace-pre-wrap rounded-md border border-[#D6CBBD]/10 bg-[#0B0B0D] p-3.5 font-sans text-xs leading-relaxed text-[#B8B0A5]">
                  {formattedMessage}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
