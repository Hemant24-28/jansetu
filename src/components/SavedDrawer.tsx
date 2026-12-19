import {useEffect} from 'react';
import {Copy, Trash2, X} from 'lucide-react';
import type {SavedNote} from '../types';

interface SavedDrawerProps {
  open: boolean;
  onClose: () => void;
  notes: SavedNote[];
  onDelete: (id: string) => void;
  onCopy: (text: string, label: string) => void;
}

const KIND_LABELS: Record<SavedNote['kind'], string> = {
  scheme: 'Scheme Guide',
  document: 'Notice Summary',
  letter: 'Application Draft',
  advisory: 'Civic Answer',
};

export function SavedDrawer({open, onClose, notes, onDelete, onCopy}: SavedDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F1D33]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved civic notes"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FFFFFF] h-full flex flex-col border-l border-[#E2E8F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#0F1D33]">Saved Notes</h2>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {notes.length} {notes.length === 1 ? 'record' : 'records'} stored on this device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved notes"
            className="p-2 text-[#475569] hover:text-[#0F1D33] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {notes.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg text-[#0F1D33]">No saved notes yet</p>
              <p className="text-sm text-[#64748B] mt-2 max-w-xs mx-auto leading-relaxed">
                Save any scheme guide, simplified notice, drafted letter, or civic answer to review offline later.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {notes.map((note) => (
                <article key={note.id} className="py-5 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#64748B]">
                        {KIND_LABELS[note.kind]}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        {note.state}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="tabular-nums">{note.createdAt}</span>
                      </p>
                      <h3 className="font-serif text-[17px] font-medium text-[#0F1D33] mt-1">
                        {note.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed mt-2 line-clamp-4 whitespace-pre-line">
                    {note.summary}
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <button
                      type="button"
                      onClick={() => onCopy(note.fullText, 'Copied note text')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B73] hover:underline cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy full text
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(note.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
