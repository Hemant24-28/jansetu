export type ActiveView = 'home' | 'schemes' | 'documents' | 'grievances' | 'helplines';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'ta'
  | 'te'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
}

export interface CitationSource {
  url: string;
  title?: string;
}

export interface SimplifiedDocumentResult {
  documentTitle: string;
  documentType: string;
  urgencyLevel: 'routine' | 'action_needed' | 'urgent';
  plainSummary: string;
  amountsDue: string[];
  keyDeadlines: string[];
  actionSteps: string[];
  documentsToCarry: string[];
  jargonGlossary: Array<{term: string; meaning: string}>;
  helplineTip: string;
}

export interface DraftLetterResult {
  subjectLine: string;
  addressedTo: string;
  letterBody: string;
  requiredEnclosures: string[];
  submissionPortal: string;
  followUpDays: string;
}

export interface SavedNote {
  id: string;
  kind: 'scheme' | 'document' | 'letter' | 'advisory';
  title: string;
  summary: string;
  fullText: string;
  state: string;
  language: LanguageCode;
  sources?: CitationSource[];
  createdAt: string;
}

export interface HelplineEntry {
  number: string;
  name: string;
  category: 'Emergency' | 'Women & Child' | 'Farmer & Rural' | 'Consumer & Cyber' | 'Health & Senior' | 'Civic & Legal';
  description: string;
  availability: string;
  portal?: string;
}
