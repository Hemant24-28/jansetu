import type {ActiveView, LanguageCode} from '../types';
import {UI_STRINGS} from '../data/civicData';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  language: LanguageCode;
  savedCount: number;
  onOpenSaved: () => void;
}

export function Header({
  activeView,
  onNavigate,
  language,
  savedCount,
  onOpenSaved,
}: HeaderProps) {
  const t = UI_STRINGS[language] || UI_STRINGS.en;

  const navItems: Array<{id: ActiveView; label: string}> = [
    {id: 'schemes', label: t.navSchemes},
    {id: 'documents', label: t.navDocuments},
    {id: 'grievances', label: t.navGrievances},
    {id: 'helplines', label: t.navHelplines},
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-serif text-[22px] font-semibold tracking-tight text-[#0F1D33] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] rounded"
        >
          JanSetu
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B73] rounded-sm ${
                  isActive
                    ? 'text-[#0F1D33] border-[#1B3B73]'
                    : 'border-transparent hover:text-[#0F1D33] hover:border-[#CBD5E1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenSaved}
          className="px-4 py-2 text-sm font-medium text-white bg-[#1B3B73] hover:bg-[#142C57] transition-colors rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B3B73]"
        >
          {savedCount > 0 ? `${t.savedNotes} (${savedCount})` : t.savedNotes}
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#F1F5F9] overflow-x-auto"
      >
        <div className="flex items-center gap-5 px-5 py-2.5 text-sm font-medium text-[#475569]">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#0F1D33] border-[#1B3B73]'
                    : 'border-transparent text-[#64748B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
