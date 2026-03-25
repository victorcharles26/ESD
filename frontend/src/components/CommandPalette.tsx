/**
 * Global command palette for searching across all entities
 */

import { useEffect, useRef, useState } from 'react';
import { demoGet } from '../lib/demoStore';
import { IconGraduationCap, IconClipboard, IconBuilding, IconUsers } from '../components/ui/Icons';

type SearchResult = {
  id: string;
  type: 'learner' | 'applicant' | 'company' | 'cohort';
  title: string;
  subtitle?: string;
  path: string;
  Icon: React.ComponentType<{ className?: string }>;
};

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const db = demoGet();
    const needle = query.toLowerCase();
    const searchResults: SearchResult[] = [];

    // Search learners
    db.learners.forEach(learner => {
      const searchText = `${learner.first_name} ${learner.last_name} ${learner.email || ''} ${learner.cohort}`.toLowerCase();
      if (searchText.includes(needle)) {
        searchResults.push({
          id: learner.id,
          type: 'learner',
          title: `${learner.first_name} ${learner.last_name}`,
          subtitle: `${learner.cohort} • ${learner.status}`,
          path: `/learners/${learner.id}`,
          Icon: IconGraduationCap
        });
      }
    });

    // Search applicants
    db.applicants.forEach(applicant => {
      const searchText = `${applicant.first_name} ${applicant.last_name} ${applicant.email || ''} ${applicant.cohort}`.toLowerCase();
      if (searchText.includes(needle)) {
        searchResults.push({
          id: applicant.id,
          type: 'applicant',
          title: `${applicant.first_name} ${applicant.last_name}`,
          subtitle: `${applicant.cohort} • ${applicant.status}`,
          path: `/recruitment/applicants`,
          Icon: IconClipboard
        });
      }
    });

    // Search companies
    db.companies.forEach(company => {
      const searchText = `${company.name} ${company.industry || ''}`.toLowerCase();
      if (searchText.includes(needle)) {
        searchResults.push({
          id: company.id,
          type: 'company',
          title: company.name,
          subtitle: `${company.learners} learners • ${company.status}`,
          path: `/crm/companies/${company.id}`,
          Icon: IconBuilding
        });
      }
    });

    // Search cohorts
    const cohorts = new Set(db.learners.map(l => l.cohort));
    cohorts.forEach(cohort => {
      if (cohort.toLowerCase().includes(needle)) {
        const count = db.learners.filter(l => l.cohort === cohort).length;
        searchResults.push({
          id: cohort,
          type: 'cohort',
          title: cohort,
          subtitle: `${count} learners`,
          path: `/learners?cohort=${encodeURIComponent(cohort)}`,
          Icon: IconUsers
        });
      }
    });

    // Sort by relevance (exact matches first)
    searchResults.sort((a, b) => {
      const aExact = a.title.toLowerCase() === needle;
      const bExact = b.title.toLowerCase() === needle;
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      return 0;
    });

    setResults(searchResults.slice(0, 8));
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % results.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
    }
    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      const result = results[selectedIndex];
      window.location.href = result.path;
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-start justify-center pt-[20vh] pointer-events-none">
        <div className="w-full max-w-md pointer-events-auto">
          <div className="rounded-lg shadow-2xl bg-surface border border-border overflow-hidden">
            {/* Input */}
            <div className="border-b border-border p-3">
              <input
                ref={inputRef}
                type="text"
                placeholder="Search learners, applicants, companies, cohorts..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-sm placeholder-slate-500 outline-none text-slate-100"
              />
            </div>

            {/* Results */}
            {results.length > 0 ? (
              <div className="max-h-64 overflow-y-auto">
                {results.map((result, idx) => {
                  const Icon = result.Icon;
                  return (
                  <button
                    key={result.id}
                    onClick={() => {
                      window.location.href = result.path;
                      onClose();
                    }}
                    className={`
                      w-full px-3 py-2.5 flex items-start gap-3 text-left text-sm
                      hover:bg-slate-800/40 transition-colors
                      ${idx === selectedIndex ? 'bg-slate-800/60' : ''}
                      border-b border-border last:border-b-0
                    `}
                  >
                    <span className="flex-shrink-0 text-slate-400">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-100 truncate">
                        {result.title}
                      </div>
                      {result.subtitle && (
                        <div className="text-xs text-slate-400">{result.subtitle}</div>
                      )}
                    </div>
                  </button>
                  );
                })}
              </div>
            ) : query ? (
              <div className="px-3 py-8 text-center text-sm text-slate-400">
                No results found for "{query}"
              </div>
            ) : (
              <div className="px-3 py-8 text-center text-xs text-slate-500">
                Start typing to search...
              </div>
            )}

            {/* Footer hint */}
            <div className="border-t border-border px-3 py-2 text-xs text-slate-500 flex gap-2 justify-center">
              <span>↓↑ navigate</span>
              <span>•</span>
              <span>Enter select</span>
              <span>•</span>
              <span>Esc close</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
