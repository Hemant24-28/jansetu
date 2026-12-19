import {type FormEvent, useState} from 'react';
import {Bookmark, Copy, Download, FileSignature, Loader2, Printer} from 'lucide-react';
import type {DraftLetterResult, LanguageCode, SavedNote} from '../types';
import {INDIAN_STATES_AND_UTS, LANGUAGES} from '../data/civicData';

interface GrievancesViewProps {
  language: LanguageCode;
  state: string;
  onStateChange: (state: string) => void;
  onSaveNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => void;
  onCopy: (text: string, label: string) => void;
}

const DRAFT_TYPES = [
  'RTI Application (Section 6(1), RTI Act 2005)',
  'Municipal Civic Grievance (Water / Road / Sanitation)',
  'Ration Card / Pension Delay Escalation',
  'Electricity Billing or Outage Complaint',
  'Public Scholarship / Certificate Request',
  'Bank / UPI Fraud Formal Representation',
];

const DRAFT_PRESETS = [
  {
    label: 'Broken Streetlight RTI',
    draftType: 'RTI Application (Section 6(1), RTI Act 2005)',
    department: 'Public Information Officer, Municipal Corporation',
    issue:
      'Repeated complaints regarding non-functional streetlights on Ward 12 Main Road since September 2026 have not been resolved. Requesting inspection records, sanctioned repair budget, and expected completion date.',
    reliefRequested: 'Provide certified copies of work orders and status within 30 days under RTI Act 2005.',
  },
  {
    label: 'Delayed Old-Age Pension',
    draftType: 'Ration Card / Pension Delay Escalation',
    department: 'District Social Welfare Officer',
    issue:
      'Monthly old-age pension sanctioned under Beneficiary ID [XXXX] has not been credited to the linked bank account for the past four months despite active Aadhaar seeding.',
    reliefRequested: 'Verify disbursement status and release pending pension arrears immediately.',
  },
];

export function GrievancesView({
  language,
  state,
  onStateChange,
  onSaveNote,
  onCopy,
}: GrievancesViewProps) {
  const [draftType, setDraftType] = useState(DRAFT_TYPES[0]);
  const [department, setDepartment] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [location, setLocation] = useState('');
  const [issue, setIssue] = useState('');
  const [reliefRequested, setReliefRequested] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DraftLetterResult | null>(null);

  const selectedLang = LANGUAGES.find((l) => l.code === language)?.nativeName || 'English';

  const generateDraft = async (payload: {
    draftType: string;
    department: string;
    applicantName: string;
    location: string;
    issue: string;
    reliefRequested: string;
  }) => {
    if (!payload.issue.trim()) {
      setError('Please describe the issue or information you are requesting.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/draft', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...payload, state, language}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not draft the application.');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the server right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    generateDraft({draftType, department, applicantName, location, issue, reliefRequested});
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.letterBody], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jansetu-application-draft.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const applyPreset = (preset: (typeof DRAFT_PRESETS)[number]) => {
    setDraftType(preset.draftType);
    setDepartment(preset.department);
    setIssue(preset.issue);
    setReliefRequested(preset.reliefRequested);
    generateDraft({
      draftType: preset.draftType,
      department: preset.department,
      applicantName,
      location,
      issue: preset.issue,
      reliefRequested: preset.reliefRequested,
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mb-10 no-print">
        <p className="text-xs font-medium text-[#64748B] mb-2">
          03. Application & RTI Drafter
          <span aria-hidden="true" className="mx-2">
            ·
          </span>
          Drafting in {selectedLang}
        </p>
        <h1 className="font-serif text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-tight text-[#0F1D33]">
          Prepare formal applications and RTI letters
        </h1>
        <p className="text-[15px] text-[#475569] leading-relaxed mt-3">
          Describe the problem in everyday words. JanSetu formats a respectful, submission-ready letter with placeholders, enclosures, and filing instructions.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2 no-print">
        <span className="text-xs font-medium text-[#64748B] mr-1">Try example:</span>
        {DRAFT_PRESETS.map((preset) => (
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
          className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 space-y-4 no-print"
        >
          <div>
            <label htmlFor="draft-type" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Letter type
            </label>
            <select
              id="draft-type"
              value={draftType}
              onChange={(e) => setDraftType(e.target.value)}
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            >
              {DRAFT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="draft-state" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                State / UT
              </label>
              <select
                id="draft-state"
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
            <div>
              <label htmlFor="draft-name" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
                Your name (optional)
              </label>
              <input
                id="draft-name"
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Leaves [Your Name] blank"
                className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="draft-department" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Department or office (optional)
            </label>
            <input
              id="draft-department"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g., District Collector, Ward Officer, PIO"
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
          </div>

          <div>
            <label htmlFor="draft-location" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              District / Ward / Village (optional)
            </label>
            <input
              id="draft-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Ward 14, Pune"
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
          </div>

          <div>
            <label htmlFor="draft-issue" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Describe the issue or request
            </label>
            <textarea
              id="draft-issue"
              rows={5}
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Explain what happened, since when, and any complaint reference number you already have..."
              className="w-full px-3 py-2.5 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
            />
          </div>

          <div>
            <label htmlFor="draft-relief" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Action requested (optional)
            </label>
            <input
              id="draft-relief"
              type="text"
              value={reliefRequested}
              onChange={(e) => setReliefRequested(e.target.value)}
              placeholder="e.g., Repair water pipeline and waive excess billing"
              className="w-full h-11 px-3 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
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
                Drafting formal letter...
              </>
            ) : (
              <>
                <FileSignature className="w-4 h-4" />
                Generate formal draft
              </>
            )}
          </button>
        </form>

        <div className="lg:col-span-7">
          {error && (
            <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#991B1B] mb-6 no-print">
              <p className="font-medium">Could not generate draft</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {loading && !result && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-8 space-y-4">
              <div className="h-5 w-1/3 bg-[#E2E8F0] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-11/12 bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-4/5 bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded animate-pulse" />
            </div>
          )}

          {!loading && !result && !error && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-8 lg:p-10 no-print">
              <h2 className="font-serif text-xl font-medium text-[#0F1D33]">
                Print-ready official letter preview
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed mt-2 max-w-[54ch]">
                Your completed draft will include the authority heading, subject line, structured paragraphs, enclosures checklist, and suggested submission portal (such as CPGRAMS or RTI Online).
              </p>
            </div>
          )}

          {result && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 sm:p-9 print-letter">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#E2E8F0] no-print">
                <p className="text-xs text-[#64748B] truncate max-w-[38ch]">{result.subjectLine}</p>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCopy(result.letterBody, 'Copied letter')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveNote({
                        kind: 'letter',
                        title: result.subjectLine,
                        summary: `To: ${result.addressedTo}`,
                        fullText: result.letterBody,
                        state,
                        language,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B73] hover:underline cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              </div>

              <div className="font-serif text-[15px] leading-[1.85] text-[#0F1D33] whitespace-pre-wrap max-w-[68ch]">
                {result.letterBody}
              </div>

              <div className="mt-8 pt-6 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm no-print">
                <div>
                  <h3 className="text-xs font-semibold text-[#64748B] mb-2">Attach these enclosures</h3>
                  <ul className="space-y-1.5 list-disc pl-5 marker:text-[#1B3B73] text-[#334155]">
                    {result.requiredEnclosures.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[#64748B] mb-1">Where to submit</h3>
                    <p className="text-[#0F1D33]">{result.submissionPortal}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#64748B] mb-1">Typical response window</h3>
                    <p className="text-[#0F1D33]">{result.followUpDays}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
