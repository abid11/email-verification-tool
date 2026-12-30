import {
  DISPOSABLE_DOMAINS,
  EXPLICIT_DOMAIN_TYPOS,
  FREE_PROVIDER_DOMAINS,
  POPULAR_EMAIL_DOMAINS,
  ROLE_BASED_PREFIXES,
  SUSPICIOUS_LOCAL_KEYWORDS,
  TLD_TYPOS,
} from './emailLists';
import {
  formatMxRecordsCompact,
  isBadMxStatus,
  mxStatusCsvValue,
  mxStatusShortLabel,
  type MxLookupResult,
} from './dnsMx';

export type { MxLookupResult };

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface RiskFactor {
  label: string;
  points: number;
  detail: string;
}

export interface EmailAnalysis {
  input: string;
  normalized: string;
  syntaxValid: boolean;
  syntaxStatus: 'Syntax looks valid' | 'Syntax invalid';
  syntaxErrors: string[];
  syntaxWarnings: string[];
  localPart: string;
  baseLocalPart: string;
  plusTag: string | null;
  domain: string;
  tld: string;
  domainLabels: string[];
  isDisposable: boolean;
  isRoleBased: boolean;
  matchedRole: string | null;
  isFreeProvider: boolean;
  domainType: 'Free provider' | 'Disposable provider' | 'Business / custom' | 'Unknown';
  hasPlusAddressing: boolean;
  typoSuggestion: string | null;
  typoReason: string | null;
  suspiciousKeywords: string[];
  digitRatio: number;
  riskScore: number;
  riskLevel: RiskLevel;
  riskFactors: RiskFactor[];
  mx?: MxLookupResult;
  notes: string[];
  checkedAt: string;
}

export interface BulkAnalysisResult {
  results: EmailAnalysis[];
  duplicatesRemoved: number;
  rawCount: number;
  stats: BulkSummaryStats;
}

export interface BulkSummaryStats {
  total: number;
  syntaxValid: number;
  syntaxInvalid: number;
  disposable: number;
  roleBased: number;
  freeProvider: number;
  businessDomain: number;
  typoSuspected: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  noMx: number;
  mxFound: number;
  mxError: number;
  duplicatesRemoved: number;
}

/**
 * Damerau-Levenshtein distance (supports insertions, deletions, substitutions,
 * and adjacent character transpositions such as gamil -> gmail).
 */
export function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );

  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[lenA][lenB];
}

function getDomainTypoSuggestion(
  localPart: string,
  domain: string,
  tld: string
): { suggestion: string | null; reason: string | null } {
  if (!localPart || !domain || !domain.includes('.')) {
    return { suggestion: null, reason: null };
  }

  // Exact known provider match -> no typo
  if (FREE_PROVIDER_DOMAINS.has(domain) || POPULAR_EMAIL_DOMAINS.includes(domain)) {
    return { suggestion: null, reason: null };
  }

  // Explicit curated typo map
  const explicit = EXPLICIT_DOMAIN_TYPOS[domain];
  if (explicit) {
    return {
      suggestion: `${localPart}@${explicit}`,
      reason: `Common misspelling of ${explicit}`,
    };
  }

  // Check TLD-only typo on custom or provider domains
  const lowerTld = tld.toLowerCase();
  if (lowerTld && TLD_TYPOS[lowerTld]) {
    const fixedTld = TLD_TYPOS[lowerTld];
    const parts = domain.split('.');
    parts[parts.length - 1] = fixedTld;
    const fixedDomain = parts.join('.');
    const finalDomain = EXPLICIT_DOMAIN_TYPOS[fixedDomain] || fixedDomain;
    return {
      suggestion: `${localPart}@${finalDomain}`,
      reason: `Top-level domain .${lowerTld} looks like a typo for .${fixedTld}`,
    };
  }

  // Edit-distance matching against popular providers
  const maxDistance = domain.length <= 7 ? 1 : 2;
  let bestDomain: string | null = null;
  let bestDistance = Infinity;

  for (const candidate of POPULAR_EMAIL_DOMAINS) {
    if (candidate === domain) return { suggestion: null, reason: null };
    // Avoid flagging very short unrelated custom domains
    if (Math.abs(candidate.length - domain.length) > maxDistance) continue;
    const dist = damerauLevenshtein(domain, candidate);
    if (dist > 0 && dist <= maxDistance && dist < bestDistance) {
      // Ensure first character or main label overlaps meaningfully for distance 2
      if (dist === 2 && domain.split('.')[0].length <= 3) continue;
      bestDistance = dist;
      bestDomain = candidate;
    }
  }

  if (bestDomain) {
    return {
      suggestion: `${localPart}@${bestDomain}`,
      reason: `Close to popular provider ${bestDomain} (edit distance ${bestDistance})`,
    };
  }

  return { suggestion: null, reason: null };
}

function isDisposableDomain(domain: string): boolean {
  if (!domain) return false;
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  // Also catch subdomains of known disposable providers (e.g. abc.mailinator.com)
  const parts = domain.split('.');
  for (let i = 1; i < parts.length - 1; i++) {
    const parent = parts.slice(i).join('.');
    if (DISPOSABLE_DOMAINS.has(parent)) return true;
  }
  return false;
}

const LOCAL_CHAR_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const LABEL_CHAR_REGEX = /^[A-Za-z0-9-]+$/;
const ALL_DIGITS_REGEX = /^\d+$/;

export function analyzeEmail(rawInput: string): EmailAnalysis {
  const input = rawInput.trim();
  const normalized = input.toLowerCase();
  const syntaxErrors: string[] = [];
  const syntaxWarnings: string[] = [];
  const notes: string[] = [];

  if (!input) {
    return {
      input: rawInput,
      normalized: '',
      syntaxValid: false,
      syntaxStatus: 'Syntax invalid',
      syntaxErrors: ['Address is empty'],
      syntaxWarnings: [],
      localPart: '',
      baseLocalPart: '',
      plusTag: null,
      domain: '',
      tld: '',
      domainLabels: [],
      isDisposable: false,
      isRoleBased: false,
      matchedRole: null,
      isFreeProvider: false,
      domainType: 'Unknown',
      hasPlusAddressing: false,
      typoSuggestion: null,
      typoReason: null,
      suspiciousKeywords: [],
      digitRatio: 0,
      riskScore: 100,
      riskLevel: 'High',
      riskFactors: [{ label: 'Empty input', points: 100, detail: 'No email address was provided.' }],
      notes: ['Empty input'],
      checkedAt: new Date().toISOString(),
    };
  }

  // Whitespace checks
  if (/\s/.test(input)) {
    syntaxErrors.push('Contains spaces or whitespace characters inside the address.');
  }

  // Control characters or non-ASCII check (warning for IDN/UTF-8, error for control chars)
  if (/[\x00-\x1F\x7F]/.test(input)) {
    syntaxErrors.push('Contains invalid control characters.');
  }

  // @ symbol checks
  const atMatches = input.match(/@/g);
  const atCount = atMatches ? atMatches.length : 0;

  let localPart = '';
  let domainPart = '';

  if (atCount === 0) {
    syntaxErrors.push('Missing the @ separator between the local part and the domain.');
    localPart = input;
  } else if (atCount > 1) {
    syntaxErrors.push(`Contains ${atCount} @ symbols; a valid address must contain exactly one.`);
    const firstAt = input.indexOf('@');
    localPart = input.slice(0, firstAt);
    domainPart = input.slice(firstAt + 1);
  } else {
    const atIndex = input.indexOf('@');
    localPart = input.slice(0, atIndex);
    domainPart = input.slice(atIndex + 1);
  }

  // Total length check (RFC 5321 practical limit 254 characters)
  if (input.length > 254) {
    syntaxErrors.push(`Total length is ${input.length} characters (maximum allowed is 254).`);
  }

  // Local part checks
  if (atCount >= 1 && localPart.length === 0) {
    syntaxErrors.push('Local part before @ is empty.');
  } else if (localPart.length > 64) {
    syntaxErrors.push(`Local part is ${localPart.length} characters long (maximum allowed is 64).`);
  }

  if (localPart.length > 0) {
    if (localPart.startsWith('.')) {
      syntaxErrors.push('Local part cannot start with a dot (.).');
    }
    if (localPart.endsWith('.')) {
      syntaxErrors.push('Local part cannot end with a dot (.).');
    }
    if (localPart.includes('..')) {
      syntaxErrors.push('Local part cannot contain consecutive dots (..).');
    }
    if (!LOCAL_CHAR_REGEX.test(localPart)) {
      const invalidChars = Array.from(
        new Set(
          localPart
            .split('')
            .filter((ch) => !/[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]/.test(ch))
        )
      )
        .filter((ch) => !/\s/.test(ch))
        .slice(0, 5);
      if (invalidChars.length > 0) {
        syntaxErrors.push(
          `Local part contains unsupported character(s): ${invalidChars.map((c) => `"${c}"`).join(', ')}.`
        );
      }
    }
  }

  // Domain checks
  const domain = domainPart.toLowerCase();
  let domainLabels: string[] = [];
  let tld = '';

  if (atCount === 1) {
    if (!domain) {
      syntaxErrors.push('Domain part after @ is empty.');
    } else {
      if (domain.length > 253) {
        syntaxErrors.push(`Domain length is ${domain.length} characters (maximum allowed is 253).`);
      }
      if (domain.startsWith('.')) {
        syntaxErrors.push('Domain cannot start with a dot (.).');
      }
      if (domain.endsWith('.')) {
        syntaxErrors.push('Domain cannot end with a dot (.).');
      }
      if (domain.includes('..')) {
        syntaxErrors.push('Domain cannot contain consecutive dots (..).');
      }
      if (!domain.includes('.')) {
        syntaxErrors.push('Domain is missing a dot and top-level domain (e.g. .com or .co.uk).');
      }

      domainLabels = domain.split('.');
      tld = domainLabels.length > 1 ? domainLabels[domainLabels.length - 1] : '';

      for (let i = 0; i < domainLabels.length; i++) {
        const label = domainLabels[i];
        if (!label) continue;
        if (label.length > 63) {
          syntaxErrors.push(`Domain label "${label.slice(0, 16)}…" exceeds 63 characters.`);
        }
        if (label.startsWith('-') || label.endsWith('-')) {
          syntaxErrors.push(`Domain label "${label}" cannot start or end with a hyphen (-).`);
        }
        if (!LABEL_CHAR_REGEX.test(label) && !/\s/.test(label)) {
          syntaxErrors.push(
            `Domain label "${label}" contains invalid characters (only letters, digits, and hyphens are allowed).`
          );
        }
      }

      if (domainLabels.length > 1 && tld) {
        if (tld.length < 2) {
          syntaxErrors.push(`Top-level domain ".${tld}" is too short (minimum 2 characters).`);
        } else if (ALL_DIGITS_REGEX.test(tld)) {
          syntaxErrors.push(`Top-level domain ".${tld}" cannot be purely numeric.`);
        } else if (!/^[a-z]{2,63}$/.test(tld) && !/^xn--[a-z0-9-]+$/.test(tld)) {
          syntaxErrors.push(`Top-level domain ".${tld}" contains invalid characters.`);
        }
      }
    }
  } else if (atCount > 1 && domain) {
    domainLabels = domain.split('.');
    tld = domainLabels.length > 1 ? domainLabels[domainLabels.length - 1] : '';
  }

  // Soft syntax warnings
  if (localPart.length > 0 && localPart.length <= 2 && syntaxErrors.length === 0) {
    syntaxWarnings.push('Very short local part (1–2 characters).');
  }
  if (localPart.length >= 30 && localPart.length <= 64 && syntaxErrors.length === 0) {
    syntaxWarnings.push('Unusually long local part (30+ characters).');
  }
  if (/[A-Z]/.test(input)) {
    syntaxWarnings.push('Contains uppercase letters; most systems normalise addresses to lowercase.');
  }

  const syntaxValid = syntaxErrors.length === 0;
  const syntaxStatus = syntaxValid ? 'Syntax looks valid' : 'Syntax invalid';

  // Plus-addressing detection
  const plusIndex = localPart.indexOf('+');
  const hasPlusAddressing = plusIndex > 0;
  const baseLocalPart = hasPlusAddressing ? localPart.slice(0, plusIndex).toLowerCase() : localPart.toLowerCase();
  const plusTag = hasPlusAddressing ? localPart.slice(plusIndex + 1) : null;

  // Disposable detection
  const isDisposable = Boolean(domain) && isDisposableDomain(domain);

  // Role-based detection
  const roleCandidate = baseLocalPart.replace(/\.+$/, '');
  const matchedRole =
    roleCandidate && ROLE_BASED_PREFIXES.has(roleCandidate) ? roleCandidate : null;
  const isRoleBased = matchedRole !== null;

  // Free provider detection
  const isFreeProvider = Boolean(domain) && !isDisposable && FREE_PROVIDER_DOMAINS.has(domain);

  let domainType: EmailAnalysis['domainType'] = 'Unknown';
  if (isDisposable) {
    domainType = 'Disposable provider';
  } else if (isFreeProvider) {
    domainType = 'Free provider';
  } else if (domain && domain.includes('.')) {
    domainType = 'Business / custom';
  }

  // Typo suggestion
  const { suggestion: typoSuggestion, reason: typoReason } =
    atCount === 1 && localPart && domain
      ? getDomainTypoSuggestion(localPart, domain, tld)
      : { suggestion: null, reason: null };

  // Suspicious keywords check (match whole tokens split by . _ - + or exact start)
  const localTokens = baseLocalPart
    .split(/[._-]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const suspiciousKeywords = Array.from(
    new Set(
      SUSPICIOUS_LOCAL_KEYWORDS.filter(
        (kw) =>
          localTokens.includes(kw) ||
          (kw.length >= 4 && baseLocalPart.includes(kw))
      )
    )
  );

  // Digit ratio in local part
  const digitsCount = (baseLocalPart.match(/\d/g) || []).length;
  const digitRatio = baseLocalPart.length > 0 ? digitsCount / baseLocalPart.length : 0;

  // Domain complexity (hyphens / digits in domain name excluding TLD)
  const domainBody =
    domainLabels.length > 1 ? domainLabels.slice(0, -1).join('.') : domain;
  const domainHyphens = (domainBody.match(/-/g) || []).length;
  const domainDigits = (domainBody.match(/\d/g) || []).length;

  // Transparent Risk Score 0–100
  const riskFactors: RiskFactor[] = [];
  let score = 10;
  riskFactors.push({
    label: 'Baseline score',
    points: 10,
    detail: 'All browser-only checks carry a small uncertainty baseline because no mailbox check is run.',
  });

  if (!syntaxValid) {
    const pts = 70;
    score += pts;
    riskFactors.push({
      label: 'Syntax invalid',
      points: pts,
      detail: syntaxErrors[0] || 'Address does not match standard email syntax rules.',
    });
    notes.push('Syntax invalid');
  } else {
    riskFactors.push({
      label: 'Syntax looks valid',
      points: -5,
      detail: 'Matches standard local-part, domain label, and TLD formatting rules.',
    });
    score -= 5;
  }

  if (isDisposable) {
    score += 60;
    riskFactors.push({
      label: 'Disposable domain detected',
      points: 60,
      detail: `${domain} appears in the built-in temporary/disposable email list.`,
    });
    notes.push('Disposable domain');
  }

  if (typoSuggestion) {
    score += 32;
    riskFactors.push({
      label: 'Domain typo suspected',
      points: 32,
      detail: typoReason || `Possible typo; did you mean ${typoSuggestion}?`,
    });
    notes.push(`Possible typo (${typoSuggestion})`);
  }

  if (isRoleBased) {
    score += 18;
    riskFactors.push({
      label: 'Role-based address',
      points: 18,
      detail: `"${matchedRole}" typically routes to a shared team inbox rather than one person.`,
    });
    notes.push(`Role-based (${matchedRole})`);
  }

  if (suspiciousKeywords.length > 0) {
    const pts = Math.min(24, 14 + (suspiciousKeywords.length - 1) * 5);
    score += pts;
    riskFactors.push({
      label: 'Suspicious keyword in local part',
      points: pts,
      detail: `Contains placeholder or test-like term(s): ${suspiciousKeywords.join(', ')}.`,
    });
    notes.push(`Suspicious term: ${suspiciousKeywords.join(', ')}`);
  }

  if (isFreeProvider) {
    score += 8;
    riskFactors.push({
      label: 'Free email provider',
      points: 8,
      detail: `${domain} is a widely used free consumer email provider.`,
    });
    notes.push('Free provider');
  } else if (syntaxValid && !isDisposable && !typoSuggestion && domain.includes('.')) {
    score -= 3;
    riskFactors.push({
      label: 'Custom / business domain',
      points: -3,
      detail: `${domain} is not listed as a free or disposable provider.`,
    });
  }

  if (hasPlusAddressing) {
    score += 5;
    riskFactors.push({
      label: 'Plus-addressing alias used',
      points: 5,
      detail: `Uses "+${plusTag || ''}" sub-addressing; legitimate for filtering, sometimes used for repeat sign-ups.`,
    });
    notes.push('Plus-addressing');
  }

  if (baseLocalPart.length >= 4 && digitRatio >= 0.5) {
    score += 12;
    riskFactors.push({
      label: 'Numbers-heavy local part',
      points: 12,
      detail: `${Math.round(digitRatio * 100)}% of the base local part consists of digits.`,
    });
    notes.push('Numbers-heavy local part');
  }

  if (syntaxValid && baseLocalPart.length > 0 && baseLocalPart.length <= 2) {
    score += 8;
    riskFactors.push({
      label: 'Very short local part',
      points: 8,
      detail: 'Addresses with 1–2 characters before @ are less common and sometimes placeholders.',
    });
    notes.push('Very short local part');
  } else if (syntaxValid && localPart.length > 35) {
    score += 8;
    riskFactors.push({
      label: 'Unusually long local part',
      points: 8,
      detail: `Local part is ${localPart.length} characters long, which can indicate auto-generated addresses.`,
    });
    notes.push('Long local part');
  }

  if (domainHyphens >= 2 || domainDigits >= 3) {
    const pts = 10;
    score += pts;
    riskFactors.push({
      label: 'Complex domain pattern',
      points: pts,
      detail: `Domain contains ${domainHyphens} hyphen(s) and ${domainDigits} digit(s), which is mildly correlated with throwaway domains.`,
    });
    notes.push('Hyphen/digit-heavy domain');
  }

  const riskScore = Math.max(0, Math.min(100, Math.round(score)));
  const riskLevel: RiskLevel =
    riskScore <= 29 ? 'Low' : riskScore <= 59 ? 'Medium' : 'High';

  if (notes.length === 0) {
    notes.push('No major syntax or risk flags');
  }

  return {
    input,
    normalized,
    syntaxValid,
    syntaxStatus,
    syntaxErrors,
    syntaxWarnings,
    localPart,
    baseLocalPart,
    plusTag,
    domain,
    tld,
    domainLabels,
    isDisposable,
    isRoleBased,
    matchedRole,
    isFreeProvider,
    domainType,
    hasPlusAddressing,
    typoSuggestion,
    typoReason,
    suspiciousKeywords,
    digitRatio,
    riskScore,
    riskLevel,
    riskFactors,
    notes,
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Extracts email-like strings from arbitrary text, or splits newline / comma /
 * semicolon-separated lists. Deduplicates case-insensitively while preserving order.
 */
export function extractEmailsFromText(
  rawText: string,
  extractFromProse: boolean
): { emails: string[]; duplicatesRemoved: number; rawCount: number } {
  let candidates: string[] = [];

  if (extractFromProse) {
    // Broad extractor capturing malformed entries containing @ as well as normal emails
    const emailRegex = /[A-Za-z0-9._%+\-!#$&'*/=?^`{|}~@]+@[A-Za-z0-9.\-@]+/g;
    const matches = rawText.match(emailRegex);
    candidates = matches
      ? matches.map((m) => m.replace(/^[,;:<>"'()[\]]+|[,;:<>"'()[\].!?]+$/g, ''))
      : [];
  } else {
    candidates = rawText
      .split(/[\r\n,;]+/)
      .map((item) => item.trim().replace(/^["'<]+|["'>]+$/g, ''))
      .filter(Boolean);
  }

  const seen = new Set<string>();
  const emails: string[] = [];
  let duplicatesRemoved = 0;

  for (const item of candidates) {
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);
    emails.push(item);
  }

  return { emails, duplicatesRemoved, rawCount: candidates.length };
}

export function applyMxToAnalysis(
  analysis: EmailAnalysis,
  mx: MxLookupResult
): EmailAnalysis {
  // Strip any previously added MX factor / MX note so re-checks stay idempotent
  const baseFactors = analysis.riskFactors.filter((f) => !f.label.startsWith('DNS MX'));
  const baseNotes = analysis.notes.filter(
    (n) =>
      !n.startsWith('No MX') &&
      !n.startsWith('Null MX') &&
      !n.startsWith('NXDOMAIN') &&
      !n.startsWith('MX lookup') &&
      !n.startsWith('MX found') &&
      n !== 'No major syntax or risk flags'
  );

  const nextFactors = [...baseFactors];
  const nextNotes = [...baseNotes];

  if (mx.status === 'found') {
    nextFactors.push({
      label: 'DNS MX records found',
      points: 0,
      detail:
        'MX records found — domain is set up to receive email, mailbox still not guaranteed.',
    });
  } else if (mx.status === 'no_mx') {
    nextFactors.push({
      label: 'DNS MX — no records found',
      points: 45,
      detail:
        'Domain has no MX records and cannot receive email via MX — very likely to bounce.',
    });
    nextNotes.push('No MX records');
  } else if (mx.status === 'null_mx') {
    nextFactors.push({
      label: 'DNS MX — Null MX (0 .)',
      points: 60,
      detail: 'Domain declares Null MX (0 .) indicating it accepts no email.',
    });
    nextNotes.push('Null MX (0 .)');
  } else if (mx.status === 'nxdomain') {
    nextFactors.push({
      label: 'DNS MX — NXDOMAIN',
      points: 60,
      detail: 'Domain does not exist in DNS (status 3 NXDOMAIN).',
    });
    nextNotes.push('NXDOMAIN (domain does not exist)');
  } else if (mx.status === 'error') {
    nextFactors.push({
      label: 'DNS MX lookup failed',
      points: 10,
      detail: mx.message || 'Lookup failed or timed out — mail setup is unknown.',
    });
    nextNotes.push('MX lookup failed');
  }

  const rawScore = nextFactors.reduce((sum, f) => sum + f.points, 0);
  const riskScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const riskLevel: RiskLevel =
    riskScore <= 29 ? 'Low' : riskScore <= 59 ? 'Medium' : 'High';

  if (nextNotes.length === 0) {
    nextNotes.push('No major syntax or risk flags');
  }

  return {
    ...analysis,
    mx,
    riskScore,
    riskLevel,
    riskFactors: nextFactors,
    notes: nextNotes,
  };
}

export function computeBulkStats(
  results: EmailAnalysis[],
  duplicatesRemoved: number
): BulkSummaryStats {
  let syntaxValid = 0;
  let syntaxInvalid = 0;
  let disposable = 0;
  let roleBased = 0;
  let freeProvider = 0;
  let businessDomain = 0;
  let typoSuspected = 0;
  let highRisk = 0;
  let mediumRisk = 0;
  let lowRisk = 0;
  let noMx = 0;
  let mxFound = 0;
  let mxError = 0;

  for (const r of results) {
    if (r.syntaxValid) syntaxValid++;
    else syntaxInvalid++;
    if (r.isDisposable) disposable++;
    if (r.isRoleBased) roleBased++;
    if (r.isFreeProvider) freeProvider++;
    if (r.domainType === 'Business / custom') businessDomain++;
    if (r.typoSuggestion) typoSuspected++;
    if (r.riskLevel === 'High') highRisk++;
    else if (r.riskLevel === 'Medium') mediumRisk++;
    else lowRisk++;
    if (r.mx) {
      if (isBadMxStatus(r.mx.status)) noMx++;
      else if (r.mx.status === 'found') mxFound++;
      else if (r.mx.status === 'error') mxError++;
    }
  }

  return {
    total: results.length,
    syntaxValid,
    syntaxInvalid,
    disposable,
    roleBased,
    freeProvider,
    businessDomain,
    typoSuspected,
    highRisk,
    mediumRisk,
    lowRisk,
    noMx,
    mxFound,
    mxError,
    duplicatesRemoved,
  };
}

export function analyzeBulkEmails(
  rawText: string,
  extractFromProse = false
): BulkAnalysisResult {
  const { emails, duplicatesRemoved, rawCount } = extractEmailsFromText(
    rawText,
    extractFromProse
  );
  const results = emails.map(analyzeEmail);
  return {
    results,
    duplicatesRemoved,
    rawCount,
    stats: computeBulkStats(results, duplicatesRemoved),
  };
}

/**
 * Neutralise potential CSV formula injection (Excel/Sheets) and quote safely.
 */
function csvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function resultsToCsv(results: EmailAnalysis[]): string {
  const header = [
    'email',
    'syntax',
    'disposable',
    'role_based',
    'free_provider',
    'typo_suggestion',
    'mx_status',
    'mx_records',
    'risk_score',
    'risk_level',
    'notes',
  ].join(',');

  const rows = results.map((r) =>
    [
      csvCell(r.input),
      csvCell(r.syntaxValid ? 'valid' : 'invalid'),
      csvCell(r.isDisposable ? 'yes' : 'no'),
      csvCell(r.isRoleBased ? 'yes' : 'no'),
      csvCell(r.isFreeProvider ? 'yes' : 'no'),
      csvCell(r.typoSuggestion ?? ''),
      csvCell(mxStatusCsvValue(r.mx)),
      csvCell(formatMxRecordsCompact(r.mx)),
      csvCell(r.riskScore),
      csvCell(r.riskLevel),
      csvCell(r.notes.join('; ')),
    ].join(',')
  );

  return [header, ...rows].join('\r\n');
}

export function resultsToTxt(results: EmailAnalysis[], validOnly = false): string {
  const filtered = validOnly ? results.filter((r) => r.syntaxValid) : results;
  return filtered.map((r) => r.input).join('\n');
}

export function formatSingleReport(result: EmailAnalysis): string {
  const mxRecordsText = formatMxRecordsCompact(result.mx);
  const lines = [
    `Email Syntax, Risk & DNS MX Check (No SMTP mailbox check performed)`,
    `Address: ${result.input}`,
    `Syntax: ${result.syntaxStatus}`,
    `DNS MX Status: ${mxStatusShortLabel(result.mx)}`,
    `DNS MX Records: ${mxRecordsText || (result.mx?.status === 'found' ? '—' : result.mx?.message || 'Not checked')}`,
    `Risk Score: ${result.riskScore}/100 (${result.riskLevel})`,
    `Local Part: ${result.localPart || '—'}`,
    `Domain: ${result.domain || '—'} (${result.domainType})`,
    `TLD: ${result.tld ? `.${result.tld}` : '—'}`,
    `Disposable Domain: ${result.isDisposable ? 'Yes' : 'No'}`,
    `Role-Based: ${result.isRoleBased ? `Yes (${result.matchedRole})` : 'No'}`,
    `Free Provider: ${result.isFreeProvider ? 'Yes' : 'No'}`,
    `Plus-Addressing: ${result.hasPlusAddressing ? `Yes (+${result.plusTag})` : 'No'}`,
  ];
  if (result.typoSuggestion) {
    lines.push(`Typo Suggestion: ${result.typoSuggestion} (${result.typoReason})`);
  }
  if (result.syntaxErrors.length > 0) {
    lines.push(`Syntax Issues: ${result.syntaxErrors.join(' | ')}`);
  }
  lines.push(
    `Note: MX lookup uses dns.google (domain only, never full email). No SMTP handshake is run, so a domain with MX records can still bounce (e.g. 554 Relay access denied).`
  );
  return lines.join('\n');
}
