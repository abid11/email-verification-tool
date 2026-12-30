import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  Copy,
  Download,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import {
  analyzeBulkEmails,
  applyMxToAnalysis,
  computeBulkStats,
  resultsToCsv,
  resultsToTxt,
  type BulkAnalysisResult,
  type EmailAnalysis,
} from '../lib/emailChecker';
import {
  formatMxRecordsCompact,
  isBadMxStatus,
  lookupDomainsMxBatch,
  mxStatusShortLabel,
  type MxLookupResult,
} from '../lib/dnsMx';

type FilterMode =
  | 'all'
  | 'valid'
  | 'invalid'
  | 'no_mx'
  | 'disposable'
  | 'role'
  | 'free'
  | 'typo'
  | 'high';

type SortKey = 'email' | 'syntax' | 'mxStatus' | 'riskScore' | 'domainType';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 50;
const MX_CONCURRENCY = 5;

const SAMPLE_LIST = [
  'info@macinsluxe.com',
  'clare.evans@northbridge-design.co.uk',
  'sarah.miller@gmail.com',
  'SARAH.MILLER@gmail.com',
  'admin@company.com',
  'support@oakwood-bakery.co.uk',
  'noreply@example.org',
  'test@mailinator.com',
  'throwaway123@10minutemail.com',
  'name@gamil.com',
  'mark@hotmial.com',
  'bookings@studio-north.con',
  'first.last+newsletter@outlook.com',
  'invalid@@x',
  'missing-at-symbol.com',
  'bad..dots@example.com',
  'alex@-hyphen.com',
  'numeric@domain.123',
  'asdf12345@yopmail.com',
  'enquiries@localcharity.org.uk',
  'david.patel@proton.me',
  'hello@company.co.uk',
  'user@guerrillamail.com',
  'fake@trashmail.com',
  'j.brown@yahoo.co.uk',
].join('\n');

function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function BulkChecker() {
  const [rawInput, setRawInput] = useState('');
  const [extractFromProse, setExtractFromProse] = useState(false);
  const [checkMx, setCheckMx] = useState(true);
  const [bulkResult, setBulkResult] = useState<BulkAnalysisResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mxProgress, setMxProgress] = useState<{ done: number; total: number } | null>(null);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('riskScore');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [copiedValid, setCopiedValid] = useState(false);
  const runIdRef = useRef(0);

  const startBulkRun = (text: string, prose: boolean, shouldCheckMx: boolean) => {
    const currentRun = ++runIdRef.current;
    const analysis = analyzeBulkEmails(text, prose);

    if (!shouldCheckMx) {
      setBulkResult(analysis);
      setMxProgress(null);
      setFilter('all');
      setSearchQuery('');
      setPage(1);
      setIsProcessing(false);
      return;
    }

    const uniqueDomains = Array.from(
      new Set(
        analysis.results
          .filter((r) => r.syntaxValid && r.domain)
          .map((r) => r.domain)
      )
    );

    const markedChecking: EmailAnalysis[] = analysis.results.map((r) =>
      r.syntaxValid && r.domain
        ? {
            ...r,
            mx: {
              domain: r.domain,
              status: 'checking',
              records: [],
              message: 'Checking MX records…',
            },
          }
        : r
    );

    setBulkResult({
      ...analysis,
      results: markedChecking,
      stats: computeBulkStats(markedChecking, analysis.duplicatesRemoved),
    });
    setFilter('all');
    setSearchQuery('');
    setPage(1);
    setIsProcessing(false);

    if (uniqueDomains.length === 0) {
      setMxProgress(null);
      return;
    }

    setMxProgress({ done: 0, total: uniqueDomains.length });

    void lookupDomainsMxBatch(
      uniqueDomains,
      MX_CONCURRENCY,
      (domain: string, mxResult: MxLookupResult, doneCount: number, total: number) => {
        if (runIdRef.current !== currentRun) return;

        setMxProgress({ done: doneCount, total });
        setBulkResult((prev) => {
          if (!prev) return prev;
          const nextResults = prev.results.map((row) =>
            row.syntaxValid && row.domain === domain
              ? applyMxToAnalysis(row, mxResult)
              : row
          );
          return {
            ...prev,
            results: nextResults,
            stats: computeBulkStats(nextResults, prev.duplicatesRemoved),
          };
        });
      },
      () => runIdRef.current === currentRun
    ).then(() => {
      if (runIdRef.current === currentRun) {
        setMxProgress(null);
      }
    });
  };

  const handleAnalyse = () => {
    if (!rawInput.trim()) {
      runIdRef.current++;
      setBulkResult(null);
      setMxProgress(null);
      return;
    }
    setIsProcessing(true);
    // Defer slightly so React paints busy label on large lists (1,000+ rows)
    window.setTimeout(() => {
      startBulkRun(rawInput, extractFromProse, checkMx);
    }, 0);
  };

  const handleLoadSample = () => {
    setRawInput(SAMPLE_LIST);
    setExtractFromProse(false);
    startBulkRun(SAMPLE_LIST, false, checkMx);
  };

  const handleClear = () => {
    runIdRef.current++;
    setRawInput('');
    setBulkResult(null);
    setMxProgress(null);
    setSearchQuery('');
    setFilter('all');
    setPage(1);
  };

  const filteredAndSorted = useMemo(() => {
    if (!bulkResult) return [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = bulkResult.results.filter((r: EmailAnalysis) => {
      if (filter === 'valid' && !r.syntaxValid) return false;
      if (filter === 'invalid' && r.syntaxValid) return false;
      if (filter === 'no_mx' && (!r.mx || !isBadMxStatus(r.mx.status))) return false;
      if (filter === 'disposable' && !r.isDisposable) return false;
      if (filter === 'role' && !r.isRoleBased) return false;
      if (filter === 'free' && !r.isFreeProvider) return false;
      if (filter === 'typo' && !r.typoSuggestion) return false;
      if (filter === 'high' && r.riskLevel !== 'High') return false;

      if (q) {
        const hay = `${r.normalized} ${r.notes.join(' ').toLowerCase()} ${
          r.typoSuggestion ?? ''
        } ${mxStatusShortLabel(r.mx).toLowerCase()} ${formatMxRecordsCompact(r.mx).toLowerCase()}`;
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      if (sortKey === 'riskScore') return (a.riskScore - b.riskScore) * dir;
      if (sortKey === 'syntax') {
        return (Number(a.syntaxValid) - Number(b.syntaxValid)) * dir;
      }
      if (sortKey === 'mxStatus') {
        return mxStatusShortLabel(a.mx).localeCompare(mxStatusShortLabel(b.mx)) * dir;
      }
      if (sortKey === 'domainType') {
        return a.domainType.localeCompare(b.domainType) * dir;
      }
      return a.normalized.localeCompare(b.normalized) * dir;
    });

    return filtered;
  }, [bulkResult, filter, searchQuery, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredAndSorted, safePage]
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'riskScore' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const handleCopyValid = async () => {
    if (!bulkResult) return;
    const validText = resultsToTxt(bulkResult.results, true);
    if (!validText) return;
    try {
      await navigator.clipboard.writeText(validText);
      setCopiedValid(true);
      setTimeout(() => setCopiedValid(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handleDownloadCsv = () => {
    if (!bulkResult) return;
    const csv = resultsToCsv(filteredAndSorted);
    downloadTextFile(csv, 'email-syntax-risk-mx-report.csv', 'text/csv;charset=utf-8');
  };

  const handleDownloadTxt = (validOnly: boolean) => {
    if (!bulkResult) return;
    const txt = resultsToTxt(bulkResult.results, validOnly);
    downloadTextFile(
      txt,
      validOnly ? 'valid-syntax-emails.txt' : 'checked-emails.txt',
      'text/plain;charset=utf-8'
    );
  };

  const filterButtons: Array<{ id: FilterMode; label: string; count: number }> = bulkResult
    ? [
        { id: 'all', label: 'All', count: bulkResult.stats.total },
        { id: 'valid', label: 'Syntax valid', count: bulkResult.stats.syntaxValid },
        { id: 'invalid', label: 'Invalid', count: bulkResult.stats.syntaxInvalid },
        { id: 'no_mx', label: 'No MX', count: bulkResult.stats.noMx },
        { id: 'disposable', label: 'Disposable', count: bulkResult.stats.disposable },
        { id: 'role', label: 'Role-based', count: bulkResult.stats.roleBased },
        { id: 'free', label: 'Free provider', count: bulkResult.stats.freeProvider },
        { id: 'typo', label: 'Typo suspected', count: bulkResult.stats.typoSuspected },
        { id: 'high', label: 'High risk', count: bulkResult.stats.highRisk },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Input card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <label
            htmlFor="bulk-email-input"
            className="text-sm font-medium text-slate-800"
          >
            Paste email addresses (one per line, comma or semicolon separated)
          </label>
          <button
            type="button"
            onClick={handleLoadSample}
            className="text-xs font-medium text-brand-700 hover:underline underline-offset-4 self-start sm:self-auto cursor-pointer"
          >
            Load sample list (25 entries)
          </button>
        </div>

        <textarea
          id="bulk-email-input"
          rows={7}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          spellCheck={false}
          placeholder={'info@macinsluxe.com\nadmin@company.com, test@mailinator.com\nname@gamil.com; invalid@@x'}
          className="w-full p-4 font-mono text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 resize-y"
        />

        <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={checkMx}
                onChange={(e) => setCheckMx(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
              />
              Check MX for unique domains
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={extractFromProse}
                onChange={(e) => setExtractFromProse(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
              />
              Extract emails from pasted text
            </label>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {rawInput && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={handleAnalyse}
              disabled={isProcessing}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isProcessing ? 'Analysing…' : 'Analyse all'}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Syntax and risk run locally for 1,000+ rows with deduplication. When MX lookup is on, only
          unique domains (never full email addresses) are queried via <span className="font-mono">dns.google</span>{' '}
          with concurrency limit 5 and per-domain caching.
        </p>
      </div>

      {/* Results section */}
      {bulkResult && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Summary KPI strip */}
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Bulk analysis summary
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Syntax, risk, and optional domain-only DNS MX lookup — no SMTP mailbox verification performed.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyValid}
                  disabled={bulkResult.stats.syntaxValid === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedValid ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Copied valid list
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy valid-syntax list
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredAndSorted.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTxt(true)}
                  disabled={bulkResult.stats.syntaxValid === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download TXT
                </button>
              </div>
            </div>

            {/* Live MX progress indicator */}
            {mxProgress && (
              <div
                className="mb-4 p-3 rounded-lg bg-brand-50 border border-brand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-brand-900">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-700 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    Checking DNS MX records: {mxProgress.done} / {mxProgress.total} unique domains…
                  </span>
                </div>
                <div className="w-full sm:w-48 h-2 bg-brand-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-600 rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.round(
                        (mxProgress.done / Math.max(1, mxProgress.total)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-4 pt-4 border-t border-slate-100">
              <div>
                <dt className="text-xs text-slate-500">Unique total</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {bulkResult.stats.total}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Syntax valid</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                  {bulkResult.stats.syntaxValid}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Invalid</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-red-700 tabular-nums">
                  {bulkResult.stats.syntaxInvalid}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">No MX</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-red-700 tabular-nums">
                  {bulkResult.stats.noMx}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Disposable</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-red-700 tabular-nums">
                  {bulkResult.stats.disposable}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Role-based</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-amber-800 tabular-nums">
                  {bulkResult.stats.roleBased}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Free provider</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-slate-800 tabular-nums">
                  {bulkResult.stats.freeProvider}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">High risk</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-red-700 tabular-nums">
                  {bulkResult.stats.highRisk}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Duplicates cut</dt>
                <dd className="mt-0.5 font-mono text-xl font-semibold text-slate-600 tabular-nums">
                  {bulkResult.stats.duplicatesRemoved}
                </dd>
              </div>
            </dl>
          </div>

          {/* Filter & search toolbar */}
          <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter results">
              {filterButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setFilter(btn.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                    filter === btn.id
                      ? 'bg-brand-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {btn.label} ({btn.count})
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64 shrink-0">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search email, MX, notes…"
                aria-label="Filter table by email, MX records, or notes"
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
              />
            </div>
          </div>

          {/* Data table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[960px]">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-xs text-slate-500">
                  <th className="px-5 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => handleSort('email')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Email address
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('syntax')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Syntax
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('mxStatus')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      MX status
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-medium whitespace-nowrap">MX records</th>
                  <th className="px-3 py-3 font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('domainType')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Domain type
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-medium">Notes / suggestion</th>
                  <th className="px-5 py-3 font-medium text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('riskScore')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Risk score
                      <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                      No rows match the current filter or search query.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row) => {
                    const mxStatus = row.mx?.status ?? 'idle';
                    const mxRecords = formatMxRecordsCompact(row.mx);
                    return (
                      <tr key={row.normalized} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3 font-mono text-xs text-slate-900 break-all max-w-[230px]">
                          {row.input}
                        </td>
                        <td
                          className={`px-3 py-3 text-xs font-semibold whitespace-nowrap ${
                            row.syntaxValid ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {row.syntaxValid ? 'Valid' : 'Invalid'}
                        </td>
                        <td
                          className={`px-3 py-3 text-xs font-medium whitespace-nowrap ${
                            mxStatus === 'found'
                              ? 'text-emerald-700'
                              : isBadMxStatus(mxStatus)
                              ? 'text-red-700'
                              : mxStatus === 'error'
                              ? 'text-amber-800'
                              : 'text-slate-500'
                          }`}
                        >
                          {mxStatusShortLabel(row.mx)}
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-slate-600 max-w-[200px] truncate" title={mxRecords}>
                          {mxRecords || '—'}
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap">
                          {row.domainType}
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-600 max-w-[220px]">
                          {row.notes.join(' · ')}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap font-mono tabular-nums">
                          <span
                            className={`text-xs font-semibold ${
                              row.riskLevel === 'Low'
                                ? 'text-emerald-700'
                                : row.riskLevel === 'Medium'
                                ? 'text-amber-800'
                                : 'text-red-700'
                            }`}
                          >
                            {row.riskScore} · {row.riskLevel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          {filteredAndSorted.length > PAGE_SIZE && (
            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
              <span className="tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of{' '}
                {filteredAndSorted.length} rows
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 font-medium bg-white border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="tabular-nums font-medium">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 font-medium bg-white border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
