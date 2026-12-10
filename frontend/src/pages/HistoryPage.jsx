import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { List as VirtualList } from 'react-window';
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  Code2,
  Filter,
  History as HistoryIcon,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteHistoryItem,
  formatApiError,
  getHistory,
} from '../api/client';
import BugTypeBadge, { formatBugTypeLabel } from '../components/BugTypeBadge';
import CodePreview from '../components/CodePreview';
import ResultCard from '../components/ResultCard';
import { LANGUAGES } from '../utils/examples';
import { preloadAnalyzeRoute } from '../utils/preload';

const HISTORY_ROW_HEIGHT_DESKTOP = 148;
const HISTORY_ROW_HEIGHT_MOBILE = 176;

function formatDateTime(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Memoized single history card row used inside the virtualized list.
 */
const HistoryItemCard = memo(function HistoryItemCard({
  item,
  isDeleting,
  onSelect,
  onDelete,
}) {
  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View bug report: ${item.bug_type || 'other'} in ${item.language || 'Unknown'}`}
      className="history-item-visibility gpu-interactive-card group cursor-pointer rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-300/70 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200">
            <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-sky-400" />
            {item.language || 'Unknown'}
          </span>
          <BugTypeBadge bugType={item.bug_type} size="sm" />
        </div>

        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateTime(item.created_at)}
          </span>

          <button
            type="button"
            onClick={(e) => onDelete(e, item.id)}
            disabled={isDeleting}
            aria-label={`Delete analysis ${item.id}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300/70 bg-white/75 px-4 py-2 text-xs font-medium text-slate-800 transition-[background-color,color,opacity] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span>Delete</span>
          </button>
        </div>
      </div>

      <p className="mt-4 truncate text-sm font-medium text-slate-800 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-sky-300">
        {item.root_cause}
      </p>
    </article>
  );
});

const VirtualHistoryRow = memo(function VirtualHistoryRow({
  ariaAttributes,
  index,
  style,
  items,
  deletingId,
  onSelect,
  onDelete,
}) {
  const item = items[index];
  if (!item) return null;
  return (
    <div {...ariaAttributes} style={style} className="pb-4">
      <HistoryItemCard
        item={item}
        isDeleting={deletingId === item.id}
        onSelect={onSelect}
        onDelete={onDelete}
      />
    </div>
  );
});

/**
 * Displays past bug analyses with deferred search/filtering,
 * react-window virtualization, item deletion, and a lightweight detail modal.
 */
const HistoryPage = memo(function HistoryPage({ isDark }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [bugTypeFilter, setBugTypeFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (event) => setIsCompactViewport(event.matches);
    setIsCompactViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const deferredSearch = useDeferredValue(searchQuery);
  const deferredLanguage = useDeferredValue(languageFilter);
  const deferredBugType = useDeferredValue(bugTypeFilter);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getHistory();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      const friendlyMessage = formatApiError(err);
      setError(friendlyMessage);
      toast.error(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!selectedItem) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  const handleDelete = useCallback(
    async (event, id) => {
      event.stopPropagation();
      if (deletingId === id) return;

      setDeletingId(id);
      try {
        await deleteHistoryItem(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        setSelectedItem((prev) => (prev?.id === id ? null : prev));
        toast.success('Analysis deleted');
      } catch (err) {
        const friendlyMessage = formatApiError(err);
        toast.error(friendlyMessage);
      } finally {
        setDeletingId(null);
      }
    },
    [deletingId]
  );

  const handleSelectItem = useCallback((item) => {
    setSelectedItem(item);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const availableBugTypes = useMemo(() => {
    const types = new Set(['no bug', 'mismatch']);
    items.forEach((item) => {
      if (item.bug_type) {
        types.add(String(item.bug_type).trim().toLowerCase());
      }
    });
    return Array.from(types).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return items.filter((item) => {
      if (
        deferredLanguage !== 'All' &&
        (item.language || '').toLowerCase() !== deferredLanguage.toLowerCase()
      ) {
        return false;
      }

      if (
        deferredBugType !== 'All' &&
        (item.bug_type || '').trim().toLowerCase() !==
          deferredBugType.toLowerCase()
      ) {
        return false;
      }

      if (!query) return true;

      const searchableFields = [
        item.bug_type,
        item.language,
        item.root_cause,
        item.explanation,
        item.error_message,
        item.code,
      ];
      return searchableFields.some(
        (field) => field && String(field).toLowerCase().includes(query)
      );
    });
  }, [items, deferredSearch, deferredLanguage, deferredBugType]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    languageFilter !== 'All' ||
    bugTypeFilter !== 'All';

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setLanguageFilter('All');
    setBugTypeFilter('All');
  }, []);

  const listData = useMemo(
    () => ({
      items: filteredItems,
      deletingId,
      onSelect: handleSelectItem,
      onDelete: handleDelete,
    }),
    [filteredItems, deletingId, handleSelectItem, handleDelete]
  );

  const getRowKey = useCallback(
    (index, rowProps) => rowProps.items[index]?.id ?? index,
    []
  );

  const rowHeight = isCompactViewport
    ? HISTORY_ROW_HEIGHT_MOBILE
    : HISTORY_ROW_HEIGHT_DESKTOP;
  const virtualHeight = Math.min(filteredItems.length * rowHeight, 660);

  return (
    <main className="mx-auto max-w-7xl bg-transparent px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="gpu-glass-card rounded-2xl px-5 py-3 sm:px-8 sm:py-4 dark:border-transparent dark:bg-transparent dark:bg-none dark:shadow-none">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Analysis History
          </h1>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            Browse past bug reports, filter by language or bug type, and inspect
            full solutions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchHistory}
          disabled={loading}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-slate-300/70 bg-white/80 px-4 py-2 text-xs font-medium text-slate-800 shadow-xs transition-[background-color,opacity] hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 sm:self-auto dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-900"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search & Filters Bar */}
      <div className="gpu-glass-card mb-6 grid grid-cols-1 gap-4 rounded-2xl p-4 sm:p-6 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-6">
          <label htmlFor="history-search" className="sr-only">
            Search analysis history
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-400"
          />
          <input
            id="history-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bug type, language, root cause, or error text..."
            className="w-full rounded-xl border border-slate-300/70 bg-white/85 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-500 transition-[border-color] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-sky-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Language Filter */}
        <div className="relative md:col-span-3">
          <label htmlFor="history-language-filter" className="sr-only">
            Filter by programming language
          </label>
          <Code2
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600 dark:text-sky-400"
          />
          <select
            id="history-language-filter"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-300/70 bg-white/85 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-900 transition-[border-color] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-sky-400"
          >
            <option value="All">All Languages</option>
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-400"
          />
        </div>

        {/* Bug Type Filter */}
        <div className="relative md:col-span-3">
          <label htmlFor="history-bugtype-filter" className="sr-only">
            Filter by bug type
          </label>
          <Filter
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600 dark:text-sky-400"
          />
          <select
            id="history-bugtype-filter"
            value={bugTypeFilter}
            onChange={(e) => setBugTypeFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-300/70 bg-white/85 py-2.5 pl-9 pr-9 text-sm font-medium capitalize text-slate-900 transition-[border-color] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-sky-400"
          >
            <option value="All">All Bug Types</option>
            {availableBugTypes.map((type) => (
              <option key={type} value={type} className="capitalize">
                {formatBugTypeLabel(type)}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-400"
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4 animate-pulse" role="status">
          {[1, 2, 3].map((n) => (
            <div key={n} className="gpu-glass-card rounded-2xl p-4 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-6 w-20 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
                  <div className="h-6 w-28 rounded-full bg-slate-200/60 dark:bg-slate-800/70" />
                </div>
                <div className="h-4 w-32 rounded bg-slate-200/60 dark:bg-slate-800/70" />
              </div>
              <div className="mt-4 h-4 w-3/4 rounded bg-slate-200/60 dark:bg-slate-800/70" />
            </div>
          ))}
          <span className="sr-only">Loading analysis history...</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-300/80 bg-rose-50/90 p-5 shadow-[0_4px_14px_-4px_rgba(15,40,60,0.14)] [contain:layout_paint_style] sm:p-6 dark:border-rose-500/30 dark:bg-rose-950/80"
        >
          <div className="flex items-start gap-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-400" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                Could Not Load History
              </h2>
              <p className="mt-1.5 text-sm text-rose-800 dark:text-rose-300">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchHistory}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State: No History */}
      {!loading && !error && items.length === 0 && (
        <div className="gpu-glass-card flex flex-col items-center justify-center rounded-2xl border-dashed border-slate-400/50 px-6 py-16 text-center dark:border-white/15">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <HistoryIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
            No Analysis History Yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-slate-700 dark:text-slate-300">
            Run your first bug analysis and your saved reports will appear here
            for quick review.
          </p>
          <Link
            to="/analyze"
            onMouseEnter={preloadAnalyzeRoute}
            onFocus={preloadAnalyzeRoute}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            Analyze a Bug
          </Link>
        </div>
      )}

      {/* Empty State: Filters returned no matches */}
      {!loading && !error && items.length > 0 && filteredItems.length === 0 && (
        <div className="gpu-glass-card rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
            No analyses match your current filters
            {searchQuery ? ` (“${searchQuery}”)` : ''}.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 rounded-xl px-4 py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-sky-400"
            >
              Reset all filters
            </button>
          )}
        </div>
      )}

      {/* Virtualized History List (react-window) */}
      {!loading && !error && filteredItems.length > 0 && (
        <VirtualList
          rowComponent={VirtualHistoryRow}
          rowCount={filteredItems.length}
          rowHeight={rowHeight}
          rowProps={listData}
          rowKey={getRowKey}
          overscanCount={4}
          style={{ height: virtualHeight, width: '100%' }}
          className="pr-1"
        />
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 sm:p-6"
          onClick={handleCloseModal}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-300/70 bg-slate-50 shadow-xl dark:border-white/15 dark:bg-slate-950"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-900/10 bg-white px-4 py-4 sm:px-6 sm:py-5 dark:border-white/10 dark:bg-slate-900">
              <div className="flex flex-wrap items-center gap-4">
                <h2
                  id="history-modal-title"
                  className="text-base font-bold text-slate-900 dark:text-white"
                >
                  Bug Report #{selectedItem.id}
                </h2>
                <span className="rounded-lg border border-slate-300/70 bg-white px-3 py-1 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200">
                  {selectedItem.language}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close report modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 overflow-y-auto p-4 sm:space-y-6 sm:p-6">
              {(selectedItem.code || selectedItem.error_message) && (
                <div className="gpu-glass-card space-y-4 rounded-2xl p-4 sm:p-6">
                  {selectedItem.code && (
                    <div>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Submitted Source Code
                      </h3>
                      <CodePreview
                        code={selectedItem.code}
                        language={selectedItem.language || 'Python'}
                        maxHeight="220px"
                        ariaLabel="Submitted source code"
                      />
                    </div>
                  )}

                  {selectedItem.error_message && (
                    <div>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Submitted Error Message
                      </h3>
                      <pre className="font-mono max-h-40 overflow-auto rounded-xl border border-slate-300/70 bg-[#f8fafc] p-4 text-xs leading-relaxed text-rose-700 dark:border-white/10 dark:bg-slate-950/80 dark:text-rose-300">
                        {selectedItem.error_message}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              <ResultCard
                result={selectedItem}
                language={selectedItem.language || 'Python'}
                isDark={isDark}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
});

export default HistoryPage;
