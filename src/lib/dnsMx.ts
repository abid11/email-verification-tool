/**
 * Live DNS MX lookup via Google Public DNS (DNS-over-HTTPS, CORS-enabled).
 * Privacy: ONLY the domain part is sent to dns.google — never the full email address.
 * Limitation: MX records confirm domain DNS routing only; no SMTP handshake is performed.
 */

export type MxStatus =
  | 'idle'
  | 'checking'
  | 'found'
  | 'no_mx'
  | 'null_mx'
  | 'nxdomain'
  | 'error';

export interface MxRecord {
  priority: number;
  host: string;
}

export interface MxLookupResult {
  domain: string;
  status: MxStatus;
  records: MxRecord[];
  message: string;
  dnsStatus?: number;
  checkedAt?: string;
}

interface GoogleDnsAnswer {
  name?: string;
  type?: number;
  TTL?: number;
  data?: string;
}

interface GoogleDnsResponse {
  Status?: number;
  Answer?: GoogleDnsAnswer[];
}

const MX_TIMEOUT_MS = 6000;
const mxCache = new Map<string, MxLookupResult>();
const inFlight = new Map<string, Promise<MxLookupResult>>();

export function getCachedMx(domain: string): MxLookupResult | undefined {
  return mxCache.get(domain.trim().toLowerCase());
}

export function clearCachedMx(domain: string): void {
  const key = domain.trim().toLowerCase();
  mxCache.delete(key);
}

export function isBadMxStatus(status: MxStatus): boolean {
  return status === 'no_mx' || status === 'null_mx' || status === 'nxdomain';
}

export function mxStatusShortLabel(mx?: MxLookupResult): string {
  if (!mx || mx.status === 'idle') return 'Not checked';
  switch (mx.status) {
    case 'checking':
      return 'Checking…';
    case 'found':
      return 'MX found';
    case 'no_mx':
      return 'No MX records';
    case 'null_mx':
      return 'Null MX (0 .)';
    case 'nxdomain':
      return 'NXDOMAIN (no domain)';
    case 'error':
      return 'Lookup failed';
  }
}

export function mxStatusCsvValue(mx?: MxLookupResult): string {
  if (!mx || mx.status === 'idle') return 'not_checked';
  return mx.status;
}

export function formatMxRecordsCompact(mx?: MxLookupResult): string {
  if (!mx) return '';
  if (mx.status === 'null_mx') return '0 .';
  if (mx.status !== 'found' || mx.records.length === 0) return '';
  return mx.records.map((r) => `${r.priority} ${r.host}`).join('; ');
}

function parseMxAnswer(answers: GoogleDnsAnswer[] | undefined): {
  records: MxRecord[];
  isNullMx: boolean;
} {
  if (!Array.isArray(answers) || answers.length === 0) {
    return { records: [], isNullMx: false };
  }

  const parsed: MxRecord[] = [];
  let sawNullMx = false;

  for (const ans of answers) {
    if (ans.type !== 15 || typeof ans.data !== 'string') continue;
    const raw = ans.data.trim();
    const match = raw.match(/^(\d+)\s+(.+)$/);
    if (!match) continue;

    const priority = Number.parseInt(match[1], 10);
    const rawHost = match[2].trim();

    if (priority === 0 && (rawHost === '.' || rawHost === '')) {
      sawNullMx = true;
      continue;
    }

    const host = rawHost.replace(/\.+$/, '').toLowerCase();
    if (!host) continue;

    parsed.push({ priority, host });
  }

  parsed.sort((a, b) => a.priority - b.priority || a.host.localeCompare(b.host));

  if (parsed.length === 0 && sawNullMx) {
    return { records: [{ priority: 0, host: '.' }], isNullMx: true };
  }

  return { records: parsed, isNullMx: false };
}

export async function lookupDomainMx(
  rawDomain: string,
  options?: { bypassCache?: boolean }
): Promise<MxLookupResult> {
  const domain = rawDomain.trim().toLowerCase().replace(/\.+$/, '');
  if (!domain || !domain.includes('.')) {
    return {
      domain,
      status: 'error',
      records: [],
      message: 'Domain format is not suitable for DNS MX lookup.',
    };
  }

  if (!options?.bypassCache) {
    const cached = mxCache.get(domain);
    if (cached) return cached;
    const pending = inFlight.get(domain);
    if (pending) return pending;
  }

  const promise = (async (): Promise<MxLookupResult> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), MX_TIMEOUT_MS);

    try {
      const url = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/dns-json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        return {
          domain,
          status: 'error',
          records: [],
          message: `DNS lookup returned HTTP ${response.status}. Mail setup is unknown.`,
          checkedAt: new Date().toISOString(),
        };
      }

      const data = (await response.json()) as GoogleDnsResponse;
      const dnsStatus = typeof data.Status === 'number' ? data.Status : undefined;

      // Status 3 = NXDOMAIN (domain does not exist)
      if (dnsStatus === 3) {
        const result: MxLookupResult = {
          domain,
          status: 'nxdomain',
          records: [],
          dnsStatus,
          message:
            'Domain does not exist in DNS (NXDOMAIN). Messages to this domain will bounce.',
          checkedAt: new Date().toISOString(),
        };
        mxCache.set(domain, result);
        return result;
      }

      if (dnsStatus !== undefined && dnsStatus !== 0) {
        return {
          domain,
          status: 'error',
          records: [],
          dnsStatus,
          message: `DNS resolver returned status ${dnsStatus}. Mail setup could not be determined.`,
          checkedAt: new Date().toISOString(),
        };
      }

      const { records, isNullMx } = parseMxAnswer(data.Answer);

      if (isNullMx) {
        const result: MxLookupResult = {
          domain,
          status: 'null_mx',
          records,
          dnsStatus,
          message:
            'Domain publishes a Null MX record (0 .), explicitly declaring that it does not accept email.',
          checkedAt: new Date().toISOString(),
        };
        mxCache.set(domain, result);
        return result;
      }

      if (records.length === 0) {
        const result: MxLookupResult = {
          domain,
          status: 'no_mx',
          records: [],
          dnsStatus,
          message:
            'No MX records found — domain cannot receive email via MX and is very likely to bounce.',
          checkedAt: new Date().toISOString(),
        };
        mxCache.set(domain, result);
        return result;
      }

      const result: MxLookupResult = {
        domain,
        status: 'found',
        records,
        dnsStatus,
        message:
          'MX records found — domain is set up to receive email, mailbox still not guaranteed.',
        checkedAt: new Date().toISOString(),
      };
      mxCache.set(domain, result);
      return result;
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      return {
        domain,
        status: 'error',
        records: [],
        message: isAbort
          ? 'DNS MX lookup timed out after 6 seconds. Mail setup is unknown—do not guess.'
          : 'DNS MX lookup failed (network or resolver unavailable). Mail setup is unknown—do not guess.',
        checkedAt: new Date().toISOString(),
      };
    } finally {
      window.clearTimeout(timer);
      inFlight.delete(domain);
    }
  })();

  inFlight.set(domain, promise);
  return promise;
}

/**
 * Concurrency-limited batch MX resolver for unique domains in Bulk Mode.
 * Calls onDomainResult as each domain completes so the UI stays responsive.
 */
export async function lookupDomainsMxBatch(
  domains: string[],
  concurrency: number,
  onDomainResult: (domain: string, result: MxLookupResult, doneCount: number, total: number) => void,
  shouldContinue?: () => boolean
): Promise<void> {
  const unique = Array.from(
    new Set(domains.map((d) => d.trim().toLowerCase().replace(/\.+$/, '')).filter((d) => d && d.includes('.')))
  );
  const total = unique.length;
  if (total === 0) return;

  let nextIndex = 0;
  let doneCount = 0;
  const workerCount = Math.min(Math.max(1, concurrency), total);

  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      if (shouldContinue && !shouldContinue()) return;
      const idx = nextIndex++;
      if (idx >= total) return;
      const domain = unique[idx];
      const result = await lookupDomainMx(domain);
      if (shouldContinue && !shouldContinue()) return;
      doneCount++;
      onDomainResult(domain, result, doneCount, total);
    }
  });

  await Promise.all(workers);
}
