export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why did an address with MX records still bounce (554 Relay access denied)?',
    answer:
      'MX records only tell sending servers which mail host handles email for a domain—they do not prove that a specific mailbox exists or that the domain is actively configured on that host. For example, info@macinsluxe.com has valid MX records (5 mx1.hostinger.in, 10 mx2.hostinger.in) yet bounced with "554 5.7.1 Relay access denied" because the mail server rejected the recipient (such as a mailbox or domain not provisioned on that server). Without an SMTP handshake, a browser cannot detect that rejection.',
  },
  {
    question: 'Does this tool verify that an email mailbox actually exists?',
    answer:
      'No. This tool runs syntax, risk heuristics, and a live DNS MX lookup via Google Public DNS (dns.google) to confirm whether the domain has mail exchange records configured. Still, NO SMTP handshake is performed, so mailbox existence and deliverability are NOT guaranteed. A domain with valid MX records can still reject an individual address.',
  },
  {
    question: 'What data is sent over the network when I check an email?',
    answer:
      'All syntax checks, disposable domain matching, role-based detection, free-provider checks, typo suggestions, and risk scoring run locally in your browser. For the live DNS MX lookup, ONLY the domain part (never the full email address) is sent to Google Public DNS (dns.google). Full email addresses are never sent to our servers or to dns.google. Recent single-check history is stored only in your browser’s localStorage and can be cleared anytime.',
  },
  {
    question: 'What does “Syntax looks valid” actually mean?',
    answer:
      'It means the address conforms to the structural rules commonly accepted by email platforms: a single @ separator, valid local-part and total length limits, properly formatted domain labels without leading or trailing hyphens, and a plausible top-level domain. It does not guarantee delivery.',
  },
  {
    question: 'How are typo suggestions generated?',
    answer:
      'The checker compares the domain and top-level domain against a curated table of frequent misspellings (such as gamil.com, hotmial.com, .con, and .cmo) as well as edit-distance matching (Damerau-Levenshtein) against widely used providers. When a close match is found, you can apply the suggestion with a single click.',
  },
  {
    question: 'How is the 0 to 100 risk score calculated?',
    answer:
      'The score begins with a small uncertainty baseline of 10 points (because no SMTP mailbox check takes place) and adds or subtracts transparent points for each signal: syntax validity, disposable domains, suspected typos, role-based prefixes, suspicious keywords, free providers, plus-addressing, and DNS MX results (No MX +45, Null MX +60, NXDOMAIN +60, lookup failed +10, MX found +0). Every factor is listed openly below the meter.',
  },
  {
    question: 'How many rows can Bulk Mode handle?',
    answer:
      'Bulk Mode is optimised to handle 1,000 or more rows smoothly inside your browser. Syntax and risk analysis run immediately without waiting for DNS. When "Check MX for unique domains" is switched on (default), unique syntax-valid domains are checked via dns.google with a concurrency limit of 5 and per-domain caching, and the table and CSV export update with mx_status and mx_records.',
  },
  {
    question: 'What happens if I am offline or the DNS MX lookup times out?',
    answer:
      'All syntax checks, disposable domain lists, role-based prefixes, free-provider lists, and typo rules still run locally in your browser. Only the live DNS MX lookup requires an internet connection to dns.google; if it fails or times out after 6 seconds, the tool marks the MX status as "Lookup failed" (unknown, +10 uncertainty points) rather than guessing.',
  },
  {
    question: 'Should I delete every role-based or free email address from my list?',
    answer:
      'Not automatically. A small studio using hello@example.co.uk or a solo consultant using a Gmail address can be completely genuine. Treat role-based, free-provider, and plus-address flags as helpful context for review and segmentation rather than automatic reasons to block someone.',
  },
];
