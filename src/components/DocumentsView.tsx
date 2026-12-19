import {type ChangeEvent, type FormEvent, useRef, useState} from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Loader2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {LanguageCode, SavedNote, SimplifiedDocumentResult} from '../types';
import {LANGUAGES, SAMPLE_NOTICES} from '../data/civicData';

interface DocumentsViewProps {
  language: LanguageCode;
  state: string;
  onSaveNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => void;
  onCopy: (text: string, label: string) => void;
}

const URGENCY_META: Record<
  SimplifiedDocumentResult['urgencyLevel'],
  {label: string; className: string; icon: typeof CheckCircle2}
> = {
  routine: {
    label: 'Routine / Informational',
    className: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    icon: CheckCircle2,
  },
  action_needed: {
    label: 'Action Required',
    className: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    icon: Clock,
  },
  urgent: {
    label: 'Urgent Deadline',
    className: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    icon: AlertCircle,
  },
};

export function DocumentsView({language, state, onSaveNote, onCopy}: DocumentsViewProps) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileMime, setFileMime] = useState('');
  const [fileData, setFileData] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SimplifiedDocumentResult | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const langOption = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError('Please upload a file smaller than 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setFileName(file.name);
      setFileMime(file.type || 'image/jpeg');
      setFileData(base64);
      setError('');
    };
    reader.onerror = () => setError('Could not read the selected file.');
    reader.readAsDataURL(file);
  };

  const clearFile = () => {
    setFileName('');
    setFileMime('');
    setFileData('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyze = async (payload: {text: string; fileData: string; mimeType: string}) => {
    if (!payload.text.trim() && !payload.fileData) {
      setError('Please upload a notice image/PDF or paste text to explain.');
      return;
    }
    setLoading(true);
    setError('');
    stopSpeech();
    try {
      const res = await fetch('/api/simplify', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: payload.text,
          fileData: payload.fileData,
          mimeType: payload.mimeType,
          language,
          state,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not simplify this document.');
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
    analyze({text, fileData, mimeType: fileMime});
  };

  const loadSample = (sampleText: string) => {
    clearFile();
    setText(sampleText);
    analyze({text: sampleText, fileData: '', mimeType: ''});
  };

  const formatPlainText = (doc: SimplifiedDocumentResult) => {
    const lines = [
      doc.documentTitle,
      `${doc.documentType} | ${URGENCY_META[doc.urgencyLevel]?.label || doc.urgencyLevel}`,
      '',
      'Summary:',
      doc.plainSummary,
    ];
    if (doc.amountsDue.length) lines.push('', 'Amounts Due:', ...doc.amountsDue.map((x) => `- ${x}`));
    if (doc.keyDeadlines.length) lines.push('', 'Key Deadlines:', ...doc.keyDeadlines.map((x) => `- ${x}`));
    if (doc.actionSteps.length) lines.push('', 'Next Steps:', ...doc.actionSteps.map((x, i) => `${i + 1}. ${x}`));
    if (doc.documentsToCarry.length) {
      lines.push('', 'Documents to Carry:', ...doc.documentsToCarry.map((x) => `- ${x}`));
    }
    if (doc.helplineTip) lines.push('', `Helpline / Office: ${doc.helplineTip}`);
    return lines.join('\n');
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const toggleSpeech = () => {
    if (!result || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      `${result.documentTitle}. ${result.plainSummary}. ${result.actionSteps.join('. ')}`
    );
    utterance.lang = langOption.speechLocale;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const urgencyInfo = result ? URGENCY_META[result.urgencyLevel] || URGENCY_META.routine : null;
  const UrgencyIcon = urgencyInfo?.icon || CheckCircle2;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#64748B] mb-2">
          02. Notice & Document Reader
          <span aria-hidden="true" className="mx-2">
            ·
          </span>
          Explaining in {langOption.nativeName}
        </p>
        <h1 className="font-serif text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-tight text-[#0F1D33]">
          Understand any official notice or bill in plain language
        </h1>
        <p className="text-[15px] text-[#475569] leading-relaxed mt-3">
          Upload a clear photo or PDF of a municipal notice, electricity bill, bank letter, or ration communication—or paste the text below.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#64748B] mr-1">Try sample:</span>
        {SAMPLE_NOTICES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample.text)}
            className="px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#1B3B73] hover:text-[#1B3B73] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 space-y-5"
        >
          <div>
            <p className="text-sm font-medium text-[#0F1D33] mb-2">Upload photo or PDF (optional)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            {!fileName ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-7 px-4 border border-dashed border-[#94A3B8] hover:border-[#1B3B73] bg-[#F9FAFB] rounded-xl flex flex-col items-center gap-2 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5 text-[#1B3B73]" />
                <span className="text-sm font-medium text-[#0F1D33]">Choose image or PDF</span>
                <span className="text-xs text-[#64748B]">JPG, PNG, WebP, or PDF up to 8 MB</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3 p-3.5 bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#1B3B73] shrink-0" />
                  <span className="text-sm font-medium text-[#0F1D33] truncate">{fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  aria-label="Remove file"
                  className="p-1 text-[#475569] hover:text-[#991B1B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="doc-text" className="block text-sm font-medium text-[#0F1D33] mb-1.5">
              Or paste document text
            </label>
            <textarea
              id="doc-text"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste wording from an SMS alert, municipal notice, bill, or letter..."
              className="w-full px-3 py-2.5 bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg text-sm text-[#0F1D33] placeholder:text-[#94A3B8] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73]"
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
                Reading document...
              </>
            ) : (
              'Explain in simple language'
            )}
          </button>

          <p className="text-xs text-[#64748B] leading-relaxed">
            Uploaded files are processed only for this explanation and are not stored on our servers. Consider blurring sensitive numbers like full Aadhaar or bank PINs.
          </p>
        </form>

        <div className="lg:col-span-7">
          {error && (
            <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#991B1B] mb-6">
              <p className="font-medium">Could not analyze document</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {loading && !result && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-7 space-y-4">
              <div className="h-6 w-1/2 bg-[#E2E8F0] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded animate-pulse" />
              <div className="h-4 w-5/6 bg-[#F1F5F9] rounded animate-pulse" />
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="h-20 bg-[#F1F5F9] rounded-lg animate-pulse" />
                <div className="h-20 bg-[#F1F5F9] rounded-lg animate-pulse" />
              </div>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-8 lg:p-10">
              <h2 className="font-serif text-xl font-medium text-[#0F1D33]">
                Plain-language breakdown appears here
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed mt-2 max-w-[54ch]">
                You will see a short summary, urgency level, exact amounts due, deadlines, required supporting papers, a simple glossary of legal terms, and which office or helpline to contact.
              </p>
            </div>
          )}

          {result && urgencyInfo && (
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                <div>
                  <p className="text-xs text-[#64748B] mb-1.5">{result.documentType}</p>
                  <h2 className="font-serif text-[24px] font-medium text-[#0F1D33] leading-snug">
                    {result.documentTitle}
                  </h2>
                  <div
                    className={`inline-flex items-center gap-1.5 mt-3 px-2.5 py-1 text-xs font-medium rounded-md border ${urgencyInfo.className}`}
                  >
                    <UrgencyIcon className="w-3.5 h-3.5 shrink-0" />
                    {urgencyInfo.label}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                    <button
                      type="button"
                      onClick={toggleSpeech}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                    >
                      {speaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      {speaking ? 'Stop' : 'Listen'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onCopy(formatPlainText(result), 'Copied summary')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] hover:text-[#1B3B73] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveNote({
                        kind: 'document',
                        title: result.documentTitle,
                        summary: result.plainSummary,
                        fullText: formatPlainText(result),
                        state,
                        language,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B73] hover:underline cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Save note
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#0F1D33] mb-2">What this says</h3>
                <p className="text-[15px] leading-[1.7] text-[#334155] max-w-[68ch]">
                  {result.plainSummary}
                </p>
              </div>

              {(result.amountsDue.length > 0 || result.keyDeadlines.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-[#E2E8F0]">
                  <div>
                    <h3 className="text-xs font-semibold text-[#64748B] mb-2">Amounts mentioned</h3>
                    {result.amountsDue.length === 0 ? (
                      <p className="text-sm text-[#64748B]">None stated</p>
                    ) : (
                      <ul className="space-y-1.5 text-sm font-mono text-[#0F1D33] tabular-nums">
                        {result.amountsDue.map((amt, i) => (
                          <li key={i}>{amt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#64748B] mb-2">Important dates</h3>
                    {result.keyDeadlines.length === 0 ? (
                      <p className="text-sm text-[#64748B]">No specific deadline found</p>
                    ) : (
                      <ul className="space-y-1.5 text-sm font-medium text-[#0F1D33] tabular-nums">
                        {result.keyDeadlines.map((date, i) => (
                          <li key={i}>{date}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {result.actionSteps.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#0F1D33] mb-2.5">What to do next</h3>
                  <ol className="space-y-2.5 list-decimal pl-5 marker:font-mono marker:text-sm marker:text-[#1B3B73]">
                    {result.actionSteps.map((step, idx) => (
                      <li key={idx} className="text-[15px] text-[#334155] leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {result.documentsToCarry.length > 0 && (
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <h3 className="text-sm font-semibold text-[#0F1D33] mb-2">Papers to keep ready</h3>
                  <ul className="space-y-1.5 list-disc pl-5 marker:text-[#1B3B73] text-sm text-[#334155]">
                    {result.documentsToCarry.map((doc, idx) => (
                      <li key={idx}>{doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.jargonGlossary.length > 0 && (
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <h3 className="text-sm font-semibold text-[#0F1D33] mb-3">Difficult terms explained</h3>
                  <dl className="divide-y divide-[#F1F5F9]">
                    {result.jargonGlossary.map((entry, idx) => (
                      <div key={idx} className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                        <dt className="text-sm font-medium text-[#0F1D33]">{entry.term}</dt>
                        <dd className="sm:col-span-2 text-sm text-[#475569]">{entry.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {result.helplineTip && (
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <h3 className="text-xs font-semibold text-[#64748B] mb-1">Where to verify or get help</h3>
                  <p className="text-sm text-[#0F1D33] leading-relaxed">{result.helplineTip}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
