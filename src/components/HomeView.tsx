import {useState} from 'react';
import {ArrowRight, Globe, MapPin, Phone} from 'lucide-react';
import type {ActiveView, LanguageCode} from '../types';
import {
  DOCUMENTS_IMAGE,
  GRIEVANCES_IMAGE,
  HERO_IMAGE,
  INDIAN_STATES_AND_UTS,
  LANGUAGES,
  SCHEMES_IMAGE,
  UI_STRINGS,
} from '../data/civicData';

interface HomeViewProps {
  language: LanguageCode;
  state: string;
  onLanguageChange: (code: LanguageCode) => void;
  onStateChange: (state: string) => void;
  onNavigate: (view: ActiveView) => void;
}

function EditorialPhoto({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-end p-6 bg-gradient-to-br from-[#E2E8F0] via-[#F1F5F9] to-[#DBEAFE] text-[#0F1D33] ${className}`}
      >
        <p className="font-serif text-xl font-medium">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover w-full h-full ${className}`}
    />
  );
}

const QUICK_HELPLINES = [
  {number: '112', label: 'Emergency (Police, Fire, Medical)'},
  {number: '181', label: 'Women Helpline'},
  {number: '1930', label: 'Cyber Fraud'},
  {number: '1800-180-1551', label: 'Kisan Call Centre'},
  {number: '14416', label: 'Tele-MANAS Health'},
  {number: '15100', label: 'NALSA Free Legal Aid'},
];

export function HomeView({
  language,
  state,
  onLanguageChange,
  onStateChange,
  onNavigate,
}: HomeViewProps) {
  const t = UI_STRINGS[language] || UI_STRINGS.en;

  const services: Array<{
    index: string;
    id: ActiveView;
    title: string;
    description: string;
    action: string;
    image: string;
    alt: string;
  }> = [
    {
      index: '01.',
      id: 'schemes',
      title: 'Scheme Navigator',
      description:
        'Check Central and State welfare schemes, scholarships, and subsidies tailored to your household, occupation, and income.',
      action: 'Explore schemes',
      image: SCHEMES_IMAGE,
      alt: 'Indian farmer and community coordinator reviewing welfare information on a tablet beside green fields',
    },
    {
      index: '02.',
      id: 'documents',
      title: 'Notice & Document Reader',
      description:
        'Upload a photo or paste text from a utility bill, ration card notice, or municipal letter to get plain steps, deadlines, and amounts.',
      action: 'Simplify a document',
      image: DOCUMENTS_IMAGE,
      alt: 'Folded official papers, reading glasses, fountain pen, and smartphone resting on a pale limestone desk',
    },
    {
      index: '03.',
      id: 'grievances',
      title: 'Application & RTI Drafter',
      description:
        'Prepare formal, print-ready RTI Act 2005 requests, civic complaints, pension escalations, and certificate applications.',
      action: 'Draft a letter',
      image: GRIEVANCES_IMAGE,
      alt: 'Heritage Indian district civic veranda with pale stone arches and calm morning shadows',
    },
  ];

  return (
    <div>
      {/* Hero Split */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#64748B] tracking-wide mb-4">
              Public-Good Civic Assistant
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              {state}
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              10 Indian Languages
            </p>
            <h1 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-medium tracking-tight text-[#0F1D33]">
              {t.heroTitle}
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#475569] mt-6 max-w-[54ch]">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-5 mt-8">
              <button
                type="button"
                onClick={() => onNavigate('schemes')}
                className="px-6 py-3 text-sm font-medium text-white bg-[#1B3B73] hover:bg-[#142C57] transition-colors rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B3B73]"
              >
                {t.heroPrimaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('documents')}
                className="text-sm font-medium text-[#0F1D33] border-b border-[#0F1D33]/40 hover:border-[#0F1D33] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.heroSecondaryCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px] rounded-xl overflow-hidden bg-[#E2E8F0]">
              <EditorialPhoto
                src={HERO_IMAGE}
                alt="Citizens reviewing printed public service guides together at a sunlit Indian community centre"
                fallbackTitle="JanSetu Civic Centre"
              />
            </div>
            <p className="text-xs text-[#64748B] mt-2.5">
              Grounded in official portals and available across 28 states and 8 union territories.
            </p>
          </div>
        </div>
      </section>

      {/* Operational Utility Ribbon */}
      <section className="border-y border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <p className="text-sm text-[#475569]">
            Personalize results for your region and preferred script. Changes apply across every tool.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-[#334155]">
              <MapPin className="w-4 h-4 text-[#1B3B73] shrink-0" />
              <span className="sr-only">{t.regionLabel}</span>
              <select
                value={state}
                onChange={(e) => onStateChange(e.target.value)}
                className="h-10 pl-3 pr-8 bg-[#F7F8FA] border border-[#CBD5E1] rounded-lg text-sm font-medium text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] cursor-pointer"
              >
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-[#334155]">
              <Globe className="w-4 h-4 text-[#1B3B73] shrink-0" />
              <span className="sr-only">{t.languageLabel}</span>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="h-10 pl-3 pr-8 bg-[#F7F8FA] border border-[#CBD5E1] rounded-lg text-sm font-medium text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} · {lang.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Core Public Services Grid */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="font-serif text-[clamp(1.75rem,2.8vw,2.25rem)] font-medium text-[#0F1D33]">
            Practical tools for everyday civic tasks
          </h2>
          <p className="text-[15px] text-[#475569] leading-relaxed mt-3">
            Designed to be simple, private, and free of bureaucratic jargon—whether you are checking farm subsidies, reading a disconnection notice, or filing an RTI.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((svc) => (
            <article key={svc.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onNavigate(svc.id)}
                className="text-left flex flex-col h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] rounded-xl"
              >
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#E2E8F0] mb-5">
                  <EditorialPhoto
                    src={svc.image}
                    alt={svc.alt}
                    fallbackTitle={svc.title}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="font-mono text-xs text-[#64748B] tabular-nums mb-1.5">{svc.index}</p>
                <h3 className="font-serif text-[22px] font-medium text-[#0F1D33] group-hover:text-[#1B3B73] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#475569] mt-2.5 flex-1">
                  {svc.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B73] mt-5">
                  {svc.action}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Emergency Helplines Band */}
      <section className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-serif text-[26px] font-medium text-[#0F1D33]">
                Essential national helplines
              </h2>
              <p className="text-[15px] text-[#475569] mt-1.5">
                Direct toll-free numbers available across India.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('helplines')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B73] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View directory & ask Civic Guide
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 border-t border-[#E2E8F0] pt-8">
            {QUICK_HELPLINES.map((item) => (
              <a
                key={item.number}
                href={`tel:${item.number.replace(/[^0-9]/g, '')}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] rounded"
              >
                <p className="font-mono text-[20px] font-medium text-[#0F1D33] group-hover:text-[#1B3B73] tabular-nums flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#1B3B73] opacity-80 shrink-0" />
                  <span className="truncate">{item.number}</span>
                </p>
                <p className="text-xs text-[#475569] leading-snug mt-1.5">{item.label}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
