import {type FormEvent, useState} from 'react';
import {Bookmark, Copy, Loader2, Search} from 'lucide-react';
import type {CitationSource, LanguageCode, SavedNote} from '../types';
import {INDIAN_STATES_AND_UTS, LANGUAGES, SCHEME_PRESETS} from '../data/civicData';
import {MarkdownView} from './MarkdownView';

interface SchemesViewProps {
  language: LanguageCode;
  state: string;
  onStateChange: (state: string) => void;
  onSaveNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => void;
  onCopy: (text: string, label: string) => void;
}

const AGE_GROUPS = ['Student / Minor (Under 18)', 'Youth (15–24)', 'Adult (18–59)', 'Senior (60+)'];
const OCCUPATIONS = [
  'Farmer / Agricultural Worker',
  'Salaried Employee',
  'Artisan / Self-Employed',
  'Student',
  'Homemaker',
  'Daily Wage / Construction Worker',
  'Unemployed / Job Seeker',
  'Retired / Senior Citizen',
  'Small Business / MSME Owner',
];
const INCOME_SLABS = [
  'Below ₹1.5 Lakh',
  '₹1.5 – ₹3 Lakh',
  '₹3 – ₹6 Lakh',
  '₹6 – ₹8 Lakh',
  'Above ₹8 Lakh',
];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority', 'Person with Disability (PwD)'];
const GENDERS = ['Any', 'Female', 'Male', 'Other'];

export function SchemesView({
  language,
  state,
  onStateChange,
  onSaveNote,
  onCopy,
}: SchemesViewProps) {
  const [ageGroup, setAgeGroup] = useState('Adult (18–59)');
  const [occupation, setOccupation] = useState('Farmer / Agricultural Worker');
  const [incomeSlab, setIncomeSlab] = useState('Below ₹1.5 Lakh');
  const [category, setCategory] = useState('General');
  const [gender, setGender] = useState('Any');
  const [goal, setGoal] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{content: string; sources: CitationSource[]} | null>(null);

  const selectedLang = LANGUAGES.find((l) => l.code === language)?.nativeName || 'English';

  const runSearch = async (payload: {
    state: string;
    ageGroup: string;
    occupation: string;
    incomeSlab: string;
    category: string;
    gender: string;
    goal: string;
  }) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/schemes', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...payload, language}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not retrieve matching schemes.');
      }
      setResult({content: data.content, sources: data.sources || []});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the server right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch({state, ageGroup, occupation, incomeSlab, category, gender, goal});
  };

  const applyPreset = (preset: (typeof SCHEME_PRESETS)[number]) => {
    onStateChange(preset.state);
    setAgeGroup(preset.ageGroup);
    setOccupation(preset.occupation);
    setIncomeSlab(preset.incomeSlab);
    setCategory(preset.category);
    setGender(preset.gender);
    setGoal(preset.goal);
    runSearch({
      state: preset.state,
      ageGroup: preset.ageGroup,
      occupation: preset.occupation,
      incomeSlab: preset.incomeSlab,
      category: preset.category,
      gender: preset.gender,
      goal: preset.goal,
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#64748B] mb-2">
          01. Scheme Navigator
          <span aria-hidden="true" className="mx-2">
            ·
          </span>
          Responding in {selectedLang}
        </p>
        <h1 className="font-serif text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-tight text-[#0F1D33]">
          Find Central and State schemes you qualify for
        </h1>
        <p className="text-[15px] text-[#475569] leading-relaxed mt-3">
          Share a few household details to receive live, source-backed eligibility guidance, required documents, and official application steps.
        </p>
      </div>

      {/* Preset examples */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#64748B] mr-1">Try profile:</span>
        {SCHEME_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#1B3B73] hover:text-[#1B3B73] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 space-y-5"
        >
          <div>
            <label htmlFor="scheme-state" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              State or Union Territory
            </label>
            <select
              id="scheme-state"
              value={state}
              onChange={(e) => onStateChange(e.target.value)}
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            >
              {INDIAN_STATES_AND_UTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="scheme-age" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                Age group
              </label>
              <select
                id="scheme-age"
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
              >
                {AGE_GROUPS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="scheme-gender" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                Gender
              </label>
              <select
                id="scheme-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
              >
                {GENDERS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="scheme-occupation" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Primary occupation
            </label>
            <select
              id="scheme-occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            >
              {OCCUPATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="scheme-income" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                Annual family income
              </label>
              <select
                id="scheme-income"
                value={incomeSlab}
                onChange={(e) => setIncomeSlab(e.target.value)}
                className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
              >
                {INCOME_SLABS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="scheme-category" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                Social category
              </label>
              <select
                id="scheme-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="scheme-goal" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Specific need (optional)
            </label>
            <textarea
              id="scheme-goal"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="For example: housing loan subsidy, girl child education, solar pump, or health card"
              className="w-full px-3 py-2.5 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 px-5 text-sm font-medium text-white bg-[#1B3B73] hover:bg-[#142C57] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching official schemes...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Find matching schemes
              </>
            )}
          </button>
        </form>

        <div className="lg:col-span-7">
          {error && (
            <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#991B1B] mb-6">
              <p className="font-medium">Unable to complete search</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {loading && !result && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-7 space-y-4">
              <div className="h-6 w-2/5 bg-[#E2E8F0] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-5/6 bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-4/6 bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-6 w-1/3 bg-[#E2E8F0] rounded animate-pulse mt-6" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-[#F1F5F9] rounded animate-pulse" />
            </div>
          )}

          {!loading && !result && !error && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-8 lg:p-10">
              <h2 className="font-serif text-xl font-medium text-[#0F1D33]">
                Ready to search for {state}
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed mt-2 max-w-[54ch]">
                Select your household profile on the left or pick one of the quick profiles above. Results include eligibility rules, benefits, documents to keep ready, and official portal links.
              </p>
              <div className="mt-6 pt-6 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#475569]">
                <div>
                  <p className="font-medium text-[#0F1D33]">Live portal verification</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Checks current Central and {state} guidelines with clickable source citations.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#0F1D33]">No personal ID needed</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Never enter Aadhaar, PAN, or bank account numbers. Only broad eligibility slabs are used.
                  </p>
                </div>
              </div>
            </div>
          )}

          {result && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E2E8F0]">
                <p className="text-xs text-[#64748B]">
                  {state}
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  {occupation}
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  {incomeSlab}
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onCopy(result.content, 'Copied scheme guide')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveNote({
                        kind: 'scheme',
                        title: `Schemes for ${occupation} (${state})`,
                        summary: result.content.replace(/[#*]/g, '').slice(0, 260),
                        fullText: result.content,
                        state,
                        language,
                        sources: result.sources,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B73] hover:underline cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Save note
                  </button>
                </div>
              </div>

              <MarkdownView content={result.content} sources={result.sources} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
