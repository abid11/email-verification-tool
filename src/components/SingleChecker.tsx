import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  History,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  analyzeEmail,
  applyMxToAnalysis,
  formatSingleReport,
  type EmailAnalysis,
} from '../lib/emailChecker';
import {
  clearCachedMx,
  lookupDomainMx,
  mxStatusShortLabel,
  type MxLookupResult,
} from '../lib/dnsMx';
import { RiskMeter } from './RiskMeter';

const HISTORY_KEY = 'evt_recent_checks_v1';
const MAX_HISTORY = 12;

const EXAMPLE_EMAILS: Array<{ email: string; note?: string }> = [
  { email: 'info@macinsluxe.com', note: 'MX-found example' },
  { email: 'sarah.miller@gmail.com' },
  { email: 'admin@company.com' },
  { email: 'test@mailinator.com' },
  { email: 'name@gamil.com' },
  { email: 'invalid@@x' },
  { email: 'first.last+tag@outlook.com' },
];

function loadHistory(): EmailAnalysis[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

export function SingleChecker() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<EmailAnalysis | null>(null);
  const [history, setHistory] = useState<EmailAnalysis[]>(() => loadHistory());
  const [copied, setCopied] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  const upsertHistory = (entry: EmailAnalysis) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.normalized !== entry.normalized);
      return [entry, ...filtered].slice(0, MAX_HISTORY);
    });
  };

  const runMxForAnalysis = async (
    baseAnalysis: EmailAnalysis,
    reqId: number,
    bypassCache = false
  ) => {
    if (!baseAnalysis.syntaxValid || !baseAnalysis.domain) return;

    const checkingMx: MxLookupResult = {
      domain: baseAnalysis.domain,
      status: 'checking',
      records: [],
      message: `Querying Google Public DNS (dns.google) for ${baseAnalysis.domain} MX records…`,
    };

    const withChecking: EmailAnalysis = { ...baseAnalysis, mx: checkingMx };
    setResult(withChecking);

    if (bypassCache) {
      clearCachedMx(baseAnalysis.domain);
    }

    const mxResult = await lookupDomainMx(baseAnalysis.domain, { bypassCache });
    if (requestIdRef.current !== reqId) return;

    const updated = applyMxToAnalysis(baseAnalysis, mxResult);
    setResult(updated);
    upsertHistory(updated);
  };

  const runCheck = (emailToCheck: string) => {
    const trimmed = emailToCheck.trim();
    if (!trimmed) {
      requestIdRef.current++;
      setResult(null);
      return;
    }

    const reqId = ++requestIdRef.current;
    const analysis = analyzeEmail(trimmed);
    setCopied(false);
    setResult(analysis);
    upsertHistory(analysis);

    if (analysis.syntaxValid && analysis.domain) {
      void runMxForAnalysis(analysis, reqId);
    }
  };

  const handleRetryMx = () => {
    if (!result || !result.syntaxValid || !result.domain) return;
    const reqId = ++requestIdRef.current;
    void runMxForAnalysis(result, reqId, true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCheck(input);
  };

  const handleExample = (example: string) => {
    setInput(example);
    runCheck(example);
  };

  const handleApplySuggestion = (suggestion: string) => {
    setInput(suggestion);
    runCheck(suggestion);
  };

  const handleCopyReport = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(formatSingleReport(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore
    }
  };

  const renderMxCard = (current: EmailAnalysis) => {
    if (!current.syntaxValid || !current.domain) {
      return null;
    }

    const mx = current.mx;
    const status = mx?.status ?? 'idle';

    const containerClass =
      status === 'found'
        ? 'bg-emerald-50/60 border-emerald-200'
        : status === 'no_mx' || status === 'null_mx' || status === 'nxdomain'
        ? 'bg-red-50 border-red-200'
        : status === 'error'
        ? 'bg-amber-50 border-amber-200'
        : 'bg-slate-50 border-slate-200';

    const headingClass =
      status === 'found'
        ? 'text-emerald-900'
        : status === 'no_mx' || status === 'null_mx' || status === 'nxdomain'
        ? 'text-red-900'
        : status === 'error'
        ? 'text-amber-900'
        : 'text-slate-900';

    return (
      <div
        className={`p-4 sm:p-5 rounded-lg border ${containerClass}`}
        aria-live="polite"
        aria-label="DNS MX record check"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              {status === 'checking' && (
                <Loader2 className="w-4 h-4 text-brand-700 animate-spin shrink-0" aria-hidden="true" />
              )}
              {status === 'found' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              )}
              {(status === 'no_mx' || status === 'null_mx' || status === 'nxdomain') && (
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              )}
              {status === 'error' && (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              )}
              <h3 className={`font-display text-sm font-semibold ${headingClass}`}>
                DNS MX check — {mxStatusShortLabel(mx)}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {mx?.message ?? 'Ready to look up MX records.'}
            </p>
          </div>

          {status === 'error' && (
            <button
              type="button"
              onClick={handleRetryMx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-950 bg-amber-200 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry MX lookup
            </button>
          )}
        </div>

        {status === 'found' && mx && mx.records.length > 0 && (
          <div className="mt-3 pt-3 border-t border-emerald-200/80">
            <p className="text-xs font-medium text-slate-600 mb-2">
              MX records sorted by priority (lowest tried first):
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-emerald-200/60">
                    <th className="py-1.5 pr-4 font-medium w-24">Priority</th>
                    <th className="py-1.5 font-medium">Mail server host</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {mx.records.map((rec) => (
                    <tr key={`${rec.priority}-${rec.host}`}>
                      <td className="py-1.5 pr-4 font-mono tabular-nums text-slate-800">
                        {rec.priority}
                      </td>
                      <td className="py-1.5 font-mono text-slate-900 break-all">
                        {rec.host}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              Only the domain (<span className="font-mono">{current.domain}</span>) was sent to{' '}
              <span className="font-mono">dns.google</span>. Because no SMTP handshake is performed,
              a domain with MX records can still bounce (for example{' '}
              <span className="font-mono">554 5.7.1 Relay access denied</span>) if the specific
              mailbox or domain is not provisioned on that mail server.
            </p>
          </div>
        )}

        {status === 'null_mx' && (
          <p className="mt-2 font-mono text-xs text-red-900">
            Record returned: 0 . (RFC 7505 Null MX)
          </p>
        )}

        {status !== 'found' && status !== 'checking' && (
          <p className="mt-2 text-xs text-slate-600">
            Query source: Google Public DNS (<span className="font-mono">dns.google</span>) — only{' '}
            <span className="font-mono">{current.domain}</span> was sent, never the full email address.
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Main checker panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
        <form onSubmit={handleSubmit} noValidate aria-label="Single email syntax, risk, and DNS MX checker">
          <label
            htmlFor="single-email-input"
            className="block text-sm font-medium text-slate-800 mb-2"
          >
            Enter an email address to check syntax, risk, and DNS MX records
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="single-email-input"
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. name@example.co.uk"
              className="flex-1 min-w-0 px-4 py-3 text-base font-mono text-slate-900 bg-slate-50 border border-slate-300 rounded-lg placeholder:text-slate-400 placeholder:font-sans focus:bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 transition-colors"
            />
            <button
              type="submit"
              className="px-6 py-3 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Check email
            </button>
          </div>
        </form>

        {/* Interactive example buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Try example:</span>
          {EXAMPLE_EMAILS.map(({ email, note }) => (
            <button
              key={email}
              type="button"
              onClick={() => handleExample(email)}
              className={`px-2.5 py-1.5 text-xs font-mono border rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                note
                  ? 'text-brand-800 bg-brand-50 border-brand-200 hover:bg-brand-100'
                  : 'text-slate-700 bg-slate-100 border-slate-200 hover:bg-brand-50 hover:text-brand-800 hover:border-brand-200'
              }`}
            >
              {email}
              {note ? (
                <span className="font-sans text-[11px] text-brand-700 ml-1.5">
                  ({note})
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Result breakdown */}
        {result && (
          <div
            className="mt-8 pt-8 border-t border-slate-200 space-y-8"
            aria-live="polite"
            aria-label="Email analysis results"
          >
            {/* Top summary row */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  {result.syntaxValid ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-700 shrink-0" aria-hidden="true" />
                  )}
                  <h2
                    className={`font-display text-xl font-bold ${
                      result.syntaxValid ? 'text-emerald-800' : 'text-red-800'
                    }`}
                  >
                    {result.syntaxStatus}
                  </h2>
                </div>
                <p className="font-mono text-sm sm:text-base text-slate-900 break-all">
                  {result.input}
                </p>
                <p className="text-xs text-slate-500">
                  Syntax, risk, and domain-only DNS MX lookup — no SMTP mailbox handshake performed.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    Copied result
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copy result
                  </>
                )}
              </button>
            </div>

            {/* Distinct DNS MX check card */}
            {renderMxCard(result)}

            {/* Typo suggestion prompt */}
            {result.typoSuggestion && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-amber-900">
                      Did you mean{' '}
                      <span className="font-mono underline decoration-amber-400 underline-offset-2">
                        {result.typoSuggestion}
                      </span>
                      ?
                    </p>
                    <p className="text-xs text-amber-800 mt-0.5">{result.typoReason}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplySuggestion(result.typoSuggestion!)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-950 bg-amber-200 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply suggestion
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Risk meter */}
            <div className="pt-2">
              <RiskMeter score={result.riskScore} level={result.riskLevel} />
            </div>

            {/* Syntax errors or warnings */}
            {result.syntaxErrors.length > 0 && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200">
                <h3 className="font-display text-sm font-semibold text-red-900 mb-2">
                  Syntax issues found ({result.syntaxErrors.length})
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-red-800">
                  {result.syntaxErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.syntaxWarnings.length > 0 && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <h3 className="font-display text-sm font-semibold text-slate-800 mb-1.5">
                  Formatting notes
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                  {result.syntaxWarnings.map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Address anatomy grid */}
            <div className="pt-6 border-t border-slate-200">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-4">
                Address breakdown
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6">
                <div>
                  <dt className="text-xs text-slate-500">Local part</dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-slate-900 break-all">
                    {result.localPart || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Domain</dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-slate-900 break-all">
                    {result.domain || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Top-level domain</dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-slate-900">
                    {result.tld ? `.${result.tld}` : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Domain classification</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {result.domainType}
                  </dd>
                </div>
              </dl>

              <dl className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-y-5 gap-x-6">
                <div>
                  <dt className="text-xs text-slate-500">Disposable domain</dt>
                  <dd
                    className={`mt-1 text-sm font-semibold ${
                      result.isDisposable ? 'text-red-700' : 'text-slate-800'
                    }`}
                  >
                    {result.isDisposable ? 'Yes — flagged' : 'No'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Role-based prefix</dt>
                  <dd
                    className={`mt-1 text-sm font-semibold ${
                      result.isRoleBased ? 'text-amber-800' : 'text-slate-800'
                    }`}
                  >
                    {result.isRoleBased ? `Yes (${result.matchedRole})` : 'No'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Free provider</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-800">
                    {result.isFreeProvider ? 'Yes' : 'No'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Plus-addressing</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-800">
                    {result.hasPlusAddressing ? `Yes (+${result.plusTag || ''})` : 'No'}
                  </dd>
                </div>
              </dl>

              {result.domainLabels.length > 0 && (
                <div className="mt-5 text-xs text-slate-600">
                  <span className="text-slate-500">Domain labels ({result.domainLabels.length}): </span>
                  <span className="font-mono text-slate-800">
                    {result.domainLabels.filter(Boolean).join(' · ')}
                  </span>
                </div>
              )}
            </div>

            {/* Transparent risk factor breakdown table */}
            <div className="pt-6 border-t border-slate-200">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
                How this risk score was calculated
              </h3>
              <p className="text-sm text-slate-600 mb-4">
                Every signal adding or subtracting points is shown below. Score is clamped between 0 and 100 and updates automatically when DNS MX results arrive.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Signal</th>
                      <th className="py-2.5 pr-4 font-medium">Explanation</th>
                      <th className="py-2.5 text-right font-medium whitespace-nowrap">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.riskFactors.map((factor, idx) => (
                      <tr key={idx}>
                        <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap align-top">
                          {factor.label}
                        </td>
                        <td className="py-3 pr-4 text-slate-600 align-top">
                          {factor.detail}
                        </td>
                        <td
                          className={`py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap align-top ${
                            factor.points > 0
                              ? factor.label === 'Baseline score'
                                ? 'text-slate-600'
                                : 'text-amber-800'
                              : factor.points < 0
                              ? 'text-emerald-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {factor.points > 0 ? `+${factor.points}` : factor.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-300">
                      <td colSpan={2} className="py-3 pr-4 font-semibold text-slate-900">
                        Final estimated risk score ({result.riskLevel} risk)
                      </td>
                      <td className="py-3 text-right font-mono font-bold tabular-nums text-slate-900">
                        {result.riskScore} / 100
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent checks history stored locally */}
      {history.length > 0 && (
        <section
          aria-label="Recent local checks history"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Recent checks (stored locally in your browser)
              </h3>
            </div>
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear history
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.normalized + item.checkedAt}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    setInput(item.input);
                    setCopied(false);
                    setResult(item);
                    if (item.syntaxValid && item.domain && (!item.mx || item.mx.status === 'idle' || item.mx.status === 'checking')) {
                      const reqId = ++requestIdRef.current;
                      void runMxForAnalysis(item, reqId);
                    } else {
                      requestIdRef.current++;
                    }
                  }}
                  className="text-left font-mono text-sm text-brand-700 hover:underline underline-offset-2 break-all cursor-pointer"
                >
                  {item.input}
                </button>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 shrink-0 tabular-nums">
                  <span
                    className={
                      item.syntaxValid ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'
                    }
                  >
                    {item.syntaxValid ? 'Syntax valid' : 'Syntax invalid'}
                  </span>
                  {item.mx && item.mx.status !== 'idle' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.mx.status === 'found'
                            ? 'text-emerald-700'
                            : item.mx.status === 'error'
                            ? 'text-amber-800'
                            : item.mx.status === 'checking'
                            ? 'text-slate-500'
                            : 'text-red-700 font-medium'
                        }
                      >
                        {mxStatusShortLabel(item.mx)}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    Risk {item.riskScore}/100 ({item.riskLevel})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
