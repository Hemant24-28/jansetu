import {useEffect, useState} from 'react';
import type {ActiveView, LanguageCode, SavedNote} from './types';
import {Header} from './components/Header';
import {HomeView} from './components/HomeView';
import {SchemesView} from './components/SchemesView';
import {DocumentsView} from './components/DocumentsView';
import {GrievancesView} from './components/GrievancesView';
import {HelplinesView} from './components/HelplinesView';
import {SavedDrawer} from './components/SavedDrawer';
import {LANGUAGES} from './data/civicData';

const STORAGE_NOTES_KEY = 'jansetu_saved_notes_v1';
const STORAGE_PREFS_KEY = 'jansetu_prefs_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [state, setState] = useState<string>('All India');
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    try {
      const rawPrefs = localStorage.getItem(STORAGE_PREFS_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as {language?: LanguageCode; state?: string};
        if (parsed.language && LANGUAGES.some((l) => l.code === parsed.language)) {
          setLanguage(parsed.language);
        }
        if (parsed.state) setState(parsed.state);
      }
      const rawNotes = localStorage.getItem(STORAGE_NOTES_KEY);
      if (rawNotes) {
        const parsedNotes = JSON.parse(rawNotes) as SavedNote[];
        if (Array.isArray(parsedNotes)) setSavedNotes(parsedNotes);
      }
    } catch {
      // Ignore malformed storage entries
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify({language, state}));
    } catch {
      // Ignore storage quota issues
    }
  }, [language, state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSaveNote = (note: Omit<SavedNote, 'id' | 'createdAt'>) => {
    const newNote: SavedNote = {
      ...note,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    const next = [newNote, ...savedNotes];
    setSavedNotes(next);
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    setToast('Saved to notes');
  };

  const handleDeleteNote = (id: string) => {
    const next = savedNotes.filter((n) => n.id !== id);
    setSavedNotes(next);
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(label);
    } catch {
      setToast('Copy unavailable in this browser');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F1D33]">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        language={language}
        savedCount={savedNotes.length}
        onOpenSaved={() => setDrawerOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            language={language}
            state={state}
            onLanguageChange={setLanguage}
            onStateChange={setState}
            onNavigate={navigate}
          />
        )}
        {activeView === 'schemes' && (
          <SchemesView
            language={language}
            state={state}
            onStateChange={setState}
            onSaveNote={handleSaveNote}
            onCopy={handleCopy}
          />
        )}
        {activeView === 'documents' && (
          <DocumentsView
            language={language}
            state={state}
            onSaveNote={handleSaveNote}
            onCopy={handleCopy}
          />
        )}
        {activeView === 'grievances' && (
          <GrievancesView
            language={language}
            state={state}
            onStateChange={setState}
            onSaveNote={handleSaveNote}
            onCopy={handleCopy}
          />
        )}
        {activeView === 'helplines' && (
          <HelplinesView
            language={language}
            state={state}
            onSaveNote={handleSaveNote}
            onCopy={handleCopy}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <p className="max-w-lg leading-relaxed">
            JanSetu is an independent public-good civic guide for India. Always verify final scheme deadlines, fees, and legal requirements on official government portals before applying.
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('schemes')}
              className="hover:text-[#0F1D33] transition-colors cursor-pointer"
            >
              Schemes
            </button>
            <button
              type="button"
              onClick={() => navigate('documents')}
              className="hover:text-[#0F1D33] transition-colors cursor-pointer"
            >
              Documents
            </button>
            <button
              type="button"
              onClick={() => navigate('grievances')}
              className="hover:text-[#0F1D33] transition-colors cursor-pointer"
            >
              Grievances
            </button>
            <button
              type="button"
              onClick={() => navigate('helplines')}
              className="hover:text-[#0F1D33] transition-colors cursor-pointer"
            >
              Helplines
            </button>
          </div>
        </div>
      </footer>

      <SavedDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        notes={savedNotes}
        onDelete={handleDeleteNote}
        onCopy={handleCopy}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#0F1D33] text-white text-sm font-medium rounded-lg shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
