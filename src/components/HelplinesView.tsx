import {type FormEvent, useMemo, useState} from 'react';
import {Bookmark, Copy, ExternalLink, Loader2, Phone, Search, Send} from 'lucide-react';
import type {CitationSource, HelplineEntry, LanguageCode, SavedNote} from '../types';
import {HELPLINES, LANGUAGES} from '../data/civicData';
import {MarkdownView} from './MarkdownView';

interface HelplinesViewProps {
  language: LanguageCode;
  state: string;
  onSaveNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => void;
  onCopy: (text: string, label: string) => void;
}

const CATEGORIES: Array<'All' | HelplineEntry['category']> = [
  'All',
  'Emergency',
  'Women & Child',
  'Farmer & Rural',
  'Consumer & Cyber',
  'Health & Senior',
  'Civic & Legal',
];

const SUGGESTED_QUESTIONS = [
  'How do I freeze money after a UPI scam within the first hour?',
  'Who qualifies for free legal aid through NALSA?',
  'How to add a newborn child to an existing ration card?',
  'What is the official procedure to appeal a rejected PM-KISAN payment?',
];

export function HelplinesView({language, state, onSaveNote, onCopy}: HelplinesViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | HelplineEntry['category']>('All');

  const [question, setQuestion] = useState('');
  const [topic, setTopic] = useState('Citizen Rights & Legal Aid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState<{
    question: string;
    content: string;
    sources: CitationSource[];
  } | null>(null);

  const selectedLang = LANGUAGES.find((l) => l.code === language)?.nativeName || 'English';

  const filteredHelplines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELPLINES.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.number.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  const askGuide = async (promptText: string) => {
    if (!promptText.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/advisory', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({question: promptText, topic, state, language}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not retrieve an answer.');
      }
      setAnswer({question: promptText, content: data.content, sources: data.sources || []});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the server right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = (e: FormEvent) => {
    e.preventDefault();
    askGuide(question);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-14 space-y-16">
      {/* Helpline Directory */}
      <section>
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-[#64748B] mb-2">
            04. Civic Directory
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            Pan-India Verified Numbers
          </p>
          <h1 className="font-serif text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-tight text-[#0F1D33]">
            Emergency and public helplines
          </h1>
          <p className="text-[15px] text-[#475569] leading-relaxed mt-3">
            Direct toll-free numbers for emergencies, cyber fraud, agriculture, senior support, healthcare, and free legal aid across India.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by service or number..."
              className="w-full h-10 pl-10 pr-3 bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/60 rounded-lg overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#FFFFFF] text-[#0F1D33] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F1D33]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl overflow-hidden">
          {filteredHelplines.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              No matching helplines found. Try clearing your search.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {filteredHelplines.map((entry) => (
                <div
                  key={entry.number}
                  className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#64748B]">
                      {entry.category}
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      {entry.availability}
                    </p>
                    <h2 className="font-serif text-[18px] font-medium text-[#0F1D33] mt-0.5">
                      {entry.name}
                    </h2>
                    <p className="text-sm text-[#475569] mt-1 max-w-[64ch]">{entry.description}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5 shrink-0">
                    <a
                      href={`tel:${entry.number.replace(/[^0-9]/g, '')}`}
                      className="inline-flex items-center gap-2 font-mono text-[18px] font-medium text-[#1B3B73] hover:underline tabular-nums whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      {entry.number}
                    </a>
                    {entry.portal && (
                      <a
                        href={entry.portal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#1B3B73] whitespace-nowrap"
                      >
                        Official portal
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Grounded Civic Guide Q&A */}
      <section className="pt-12 border-t border-[#E2E8F0]">
        <div className="max-w-2xl mb-6">
          <h2 className="font-serif text-[28px] font-medium text-[#0F1D33]">
            Ask the Civic Guide
          </h2>
          <p className="text-[15px] text-[#475569] leading-relaxed mt-2">
            Have a specific question for {state}? Ask about agriculture, citizen rights, digital fraud safety, or local procedures in {selectedLang}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuestion(q);
                askGuide(q);
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#1B3B73] hover:text-[#1B3B73] rounded-lg transition-colors text-left cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Topic"
              className="h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] sm:w-60 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            >
              <option>Citizen Rights & Legal Aid</option>
              <option>Agriculture & Rural Advisory</option>
              <option>Health & Public Hospitals</option>
              <option>Cyber Safety & Banking Fraud</option>
              <option>Ration, Aadhaar & Civic IDs</option>
            </select>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask a local question for ${state}...`}
              className="flex-1 h-11 px-4 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="h-11 px-5 text-sm font-medium text-white bg-[#1B3B73] hover:bg-[#142C57] disabled:opacity-50 rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Ask
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-5 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#991B1B]">
            {error}
          </div>
        )}

        {answer && (
          <div className="mt-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-lg font-medium text-[#0F1D33]">{answer.question}</h3>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onCopy(answer.content, 'Copied civic answer')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSaveNote({
                      kind: 'advisory',
                      title: answer.question,
                      summary: answer.content.replace(/[#*]/g, '').slice(0, 260),
                      fullText: answer.content,
                      state,
                      language,
                      sources: answer.sources,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B73] hover:underline cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Save note
                </button>
              </div>
            </div>
            <MarkdownView content={answer.content} sources={answer.sources} />
          </div>
        )}
      </section>
    </div>
  );
}
