export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this tool verify that an email mailbox actually exists?',
    answer:
      'No. A web browser cannot perform SMTP handshakes, DNS lookups, or MX record checks directly. This tool checks syntax, disposable domain lists, role-based prefixes, free providers, suspected typos, and risk heuristics only. It never confirms whether a mailbox exists, is active, or can receive messages.',
  },
  {
    question: 'Are my email addresses sent to a server or stored online?',
    answer:
      'No. Every single check and bulk analysis runs locally inside your browser using JavaScript. No email addresses ever leave your device. Your recent single-check history is saved only in your browser’s localStorage so you can revisit it later, and you can clear it in one click.',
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
      'The score begins with a small uncertainty baseline of 10 points (because no mailbox check takes place) and adds or subtracts transparent points for each signal detected: syntax validity, disposable domains, suspected typos, role-based prefixes, suspicious keywords, free providers, plus-addressing, and unusual character patterns. Every factor is listed openly below the meter.',
  },
  {
    question: 'How many rows can Bulk Mode handle?',
    answer:
      'Bulk Mode is optimised to handle 1,000 or more rows smoothly right inside your browser. It supports newline, comma, or semicolon-separated lists and can also extract email-like strings from pasted paragraphs. Deduplication, sorting, filtering, copying valid-syntax entries, and CSV/TXT downloads all happen locally.',
  },
  {
    question: 'Does this tool work offline after loading?',
    answer:
      'Yes. Once the page loads in your browser, all rules, disposable domain lists, role prefixes, and typo dictionaries are already present in memory with zero external API calls. Note that external web fonts fall back cleanly to system fonts when offline.',
  },
  {
    question: 'Should I delete every role-based or free email address from my list?',
    answer:
      'Not automatically. A small studio using hello@example.co.uk or a solo consultant using a Gmail address can be completely genuine. Treat role-based, free-provider, and plus-address flags as helpful context for review and segmentation rather than automatic reasons to block someone.',
  },
];
