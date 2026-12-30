import type { BlogPost } from './blogPostsPart1';

export const BLOG_POSTS_PART_2: BlogPost[] = [
  {
    slug: 'why-smtp-verification-is-limited',
    title: 'Why Browser and SMTP Email Verification Both Have Honest Limits',
    excerpt:
      'A straight-talking look at why browsers cannot check mailboxes—and why even server-side SMTP verification often returns uncertain results today.',
    category: 'Honest Limits',
    readTime: '7 min read',
    publishedAt: '29 November 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Search online for an email checker and you will quickly find tools promising “99.9% guaranteed deliverability” or plastering green “Verified mailbox” ticks next to addresses instantly. If you have ever wondered how a static web page could possibly know whether a private inbox exists inside Google or Microsoft, the honest answer is simple: it cannot.',
          'Even dedicated server-side tools running real SMTP probes face growing technical barriers. Understanding both browser limitations and SMTP limitations helps you make realistic decisions about email hygiene rather than trusting inflated badges.',
        ],
      },
      {
        heading: 'What a Web Browser Literally Cannot Do',
        paragraphs: [
          'Web browsers run user code inside a strict security sandbox. JavaScript on a web page cannot open raw TCP sockets on port 25 to talk to a mail server, nor can it run low-level DNS queries for MX (Mail Exchanger) records directly without routing traffic through a remote backend service.',
          'That constraint actually brings a genuine privacy benefit: when a tool runs strictly locally in your browser, your customer list never leaves your laptop or phone. The trade-off is honesty—a browser-only checker can tell you whether syntax looks valid, flag disposable domains, detect role prefixes, identify free providers, suggest likely typos, and calculate a transparent risk score, nothing more.',
        ],
      },
      {
        heading: 'Why Even Server-Side SMTP Probes Struggle',
        paragraphs: [
          'Suppose you do use a backend server capable of looking up MX records and opening an SMTP session to issue a RCPT TO command without sending a message. Twenty years ago, servers often answered truthfully with a clear “250 OK” or “550 User unknown”. Today, mail providers deliberately blur those signals to deter spammers and directory-harvesting attacks:',
        ],
        list: [
          'Catch-all (accept-all) domains: Many corporate servers reply “250 OK” to every address during the SMTP handshake and only bounce non-existent recipients later internally.',
          'Greylisting and tarpitting: Servers intentionally issue temporary 4xx deferrals or slow responses to unrecognised probes, producing false “unknown” or timeout results.',
          'Probe blocking and rate limits: Major enterprise gateways block repeated RCPT TO checks from cloud IP addresses to protect user privacy.',
          'Full or disabled mailboxes: A mailbox may exist technically yet still bounce messages because storage quota is exceeded or an account is suspended.',
        ],
        callout:
          'Be cautious of any free tool that stamps a permanent “Deliverable” badge on an email address without actually delivering a confirmed message to the recipient.',
      },
      {
        heading: 'The Only Truly Reliable Confirmation',
        paragraphs: [
          'At the end of the day, the gold standard for confirming that an address both exists and belongs to a willing reader is sending a real confirmation email and having them click a link—commonly known as double opt-in. No passive probe, regex, or risk model can outperform a recipient actively replying or confirming.',
        ],
      },
      {
        heading: 'Red Flags to Watch for in “Instant Verification” Claims',
        paragraphs: [
          'Whenever you evaluate an email hygiene tool—free or paid—a few telltale claims warrant healthy scepticism:',
        ],
        list: [
          'Claims of 100% mailbox accuracy directly inside a static client-side page with no backend or DNS lookups.',
          'Permanent “Verified” or “Guaranteed Deliverable” ticks stamped on addresses hosted at catch-all corporate domains.',
          'Mystery privacy policies that fail to explain whether uploaded customer spreadsheets are retained, logged, or resold.',
        ],
      },
      {
        heading: 'Combining Local Checks with Real Confirmation',
        paragraphs: [
          'The healthiest workflow uses each layer for what it genuinely does well. First, run instant browser-based syntax and risk checks to remove broken entries, flag typos, and spot obvious throwaway domains without leaking data. Next, invite genuine sign-ups to confirm their address with a clear, concise confirmation email. Finally, monitor real bounce logs from your sending provider over time to keep your list accurate and respectful.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-clean-an-email-list-properly',
    title: 'How to Clean an Email List Before Sending a Campaign',
    excerpt:
      'A step-by-step workflow for deduplicating, fixing typos, reviewing disposable and role addresses, and exporting clean CSV files without risking your data.',
    category: 'List Hygiene',
    readTime: '7 min read',
    publishedAt: '25 November 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Over the course of a year, even carefully collected mailing lists accumulate clutter. People change jobs, mistype domain endings on mobile forms, paste duplicate rows into spreadsheets, or enter temporary addresses to download a brochure. Sending a major announcement straight to an unreviewed list risks unnecessary bounces, poor engagement metrics, and frustrated readers.',
          'Cleaning a list does not require uploading private customer spreadsheets to an unfamiliar third-party database. With a structured local workflow, you can audit thousands of entries privately in minutes.',
        ],
      },
      {
        heading: 'Step 1: Export a Single Working Copy',
        paragraphs: [
          'Always keep an untouched backup of your original spreadsheet or CRM export before making edits. That way you can safely audit every change, double-check borderline entries, and preserve related columns such as first name, sign-up date, and consent source.',
        ],
      },
      {
        heading: 'Step 2: Deduplicate Case-Insensitively',
        paragraphs: [
          'Spreadsheets frequently contain duplicates that differ only in capitalisation or trailing spaces—such as Alex.Brown@example.com and alex.brown@example.com . Removing exact case-insensitive duplicates prevents sending the same subscriber two identical messages in one afternoon, which is a fast route to spam complaints.',
        ],
      },
      {
        heading: 'Step 3: Separate Invalid Syntax Entries',
        paragraphs: [
          'Paste your list into Bulk Mode and filter by Invalid Syntax. Common discoveries include missing @ symbols, double dots, stray commas inside an address, or two addresses accidentally glued together in a single cell. Fix any obvious formatting errors manually; discard strings that are clearly not emails at all.',
        ],
      },
      {
        heading: 'Step 4: Review Typo Suggestions Carefully',
        paragraphs: [
          'Filter for suspected typos next. Entries like @gamil.com, @hotmial.com, or @company.con are often enthusiastic real subscribers who made a quick typing error. Inspect each suggestion carefully—do not bulk-replace blindly—and correct obvious provider typos before archiving any unrecoverable lines.',
        ],
        callout:
          'When exporting cleaned CSV files for Excel or Google Sheets, be careful with spreadsheet formulas. Well-built CSV exporters automatically escape leading =, +, -, or @ characters so untrusted email text cannot execute as a formula.',
      },
      {
        heading: 'Step 5: Quarantine High-Risk and Disposable Domains',
        paragraphs: [
          'Filter for Disposable Domains and High Risk scores. Throwaway providers rarely convert into long-term readers, and they frequently expire. Moving them out of your active broadcast segment helps keep engagement healthy without deleting historical records if you still need them for accounting or support.',
        ],
      },
      {
        heading: 'Step 6: Segment Role-Based and Free Providers',
        paragraphs: [
          'Treat role-based addresses (info@, support@, billing@, noreply@) and free email providers separately depending on your goal:',
        ],
        list: [
          'Remove system mailboxes like noreply@, postmaster@, and mailer-daemon@ from promotional lists immediately.',
          'Review general small-business front doors like hello@ or enquiries@ to confirm whether they genuinely opted in.',
          'Remember that free consumer domains like Gmail and Outlook are entirely normal for consumer newsletters.',
        ],
      },
      {
        heading: 'Extracting Emails from Messy Documents',
        paragraphs: [
          'Contacts do not always arrive neatly formatted inside a clean spreadsheet column. Often they are buried inside meeting minutes, forwarded email threads, support notes, or comma-separated exports from legacy booking tools. Switching Bulk Mode to prose extraction scans pasted text for email-like strings automatically, gathers them into a single deduplicated table, and flags malformed items so nothing slips through unnoticed.',
          'Before running a bulk extract on sensitive text, remember that pasting everything locally inside your browser avoids exposing colleague messages, invoice numbers, or customer notes to any remote server.',
        ],
      },
      {
        heading: 'Step 7: Export Clean Lists and Review Real Feedback',
        paragraphs: [
          'Download your reviewed CSV report (including risk score and notes) for documentation and a plain TXT file of valid-syntax addresses for your import step. Keeping that audit trail makes it straightforward to answer future questions about why a particular address was held back or corrected.',
          'Once you send your campaign, pair that preparation with real bounce handling inside your email platform to suppress hard bounces automatically. Establishing a calm, quarterly cleaning habit keeps your contact database sharp without ever handing raw customer files to unknown third parties.',
        ],
      },
    ],
  },
  {
    slug: 'reducing-email-bounces-honestly',
    title: 'Reducing Email Bounces Honestly: Double Opt-In, Hygiene, and Monitoring',
    excerpt:
      'Skip miracle deliverability promises. Here are the honest, proven practices that actually lower hard and soft bounce rates over time.',
    category: 'Deliverability',
    readTime: '6 min read',
    publishedAt: '21 November 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'High bounce rates quietly erode sender reputation. Mail providers watch how often your messages hit dead addresses, and consistently mailing broken lists makes it harder for even your best emails to reach the inbox. Unsurprisingly, marketers frequently search for a single magic button to make bounces disappear.',
          'The truth is less flashy and far more durable: keeping bounce rates low comes down to honest collection practices, lightweight pre-flight syntax checks, and steady list maintenance.',
        ],
      },
      {
        heading: 'Hard Bounces vs Soft Bounces',
        paragraphs: [
          'Not every failed delivery means the same thing:',
        ],
        list: [
          'Hard bounces signal permanent delivery failures—such as a non-existent domain, a typo in the host name, or a deleted mailbox. Suppress hard bounces promptly after confirming them from your sending logs.',
          'Soft bounces signal temporary hurdles—such as a full inbox, a server undergoing maintenance, or a message exceeding size limits. Retrying sensibly across a short window is standard, though repeated soft bounces over several weeks usually indicate an abandoned account.',
        ],
      },
      {
        heading: 'Why Double Opt-In Remains Unbeatable',
        paragraphs: [
          'Single opt-in collects addresses fast, but it also invites typos, prank submissions, bots, and throwaway addresses straight into your sending queue. Double opt-in adds one brief step: after signing up, the person receives a short confirmation message and clicks a link to activate their subscription.',
          'That single click confirms three crucial facts simultaneously: the syntax is workable, the mailbox actually exists and accepts mail, and a real person intentionally wants to hear from you. Even one typo check in the sign-up form paired with double opt-in prevents the vast majority of future hard bounces.',
        ],
      },
      {
        heading: 'Avoid Purchased or Scraped Lists',
        paragraphs: [
          'No amount of syntax cleaning can make a scraped or purchased email list safe. Bought lists are packed with outdated corporate addresses, retired domains, unengaged recipients, and spam traps placed specifically to detect unsolicited senders. Growing a smaller permission-based audience always outperforms blasting thousands of cold addresses.',
        ],
        callout:
          'Local risk scores help you spot structural problems before hitting send, but good sending reputation is earned through consent, clear unsubscribe links, and steady engagement.',
      },
      {
        heading: 'Set Up Proper Authentication on Your Sending Domain',
        paragraphs: [
          'When you send newsletters or transactional mail, configuring SPF, DKIM, and DMARC records on your own sending domain shows receiving servers that your messages are authorised. Combined with a straightforward one-click unsubscribe link and regular sunsetting of long-inactive subscribers (for example, people who have not opened or clicked in 12 months), your bounce and complaint rates stay naturally low.',
        ],
      },
      {
        heading: 'Watch Your Bounce Thresholds and List Decay',
        paragraphs: [
          'Email lists naturally decay over time as people switch employers, retire old ISP mailboxes, or change primary providers. Even a spotless permission-based list loses a noticeable slice of active addresses each year. Watching your bounce rate trend after every major send lets you spot trouble early—a sudden jump above roughly 2% on a newsletter broadcast is usually a clear cue to pause, review the most recent sign-up source, and re-check formatting and typos before mailing again.',
          'Running a gentle re-engagement check once or twice a year—asking quiet subscribers whether they still wish to hear from you and honouring non-replies by archiving them—keeps your active audience genuinely interested and reduces the odds of landing on abandoned or recycled spam-trap mailboxes.',
        ],
      },
      {
        heading: 'A Simple Routine That Works',
        paragraphs: [
          'Check new imports locally for invalid syntax, duplicates, disposable domains, and obvious typos. Use confirmation emails for new sign-ups. Honour every unsubscribe immediately. Segment inactive readers gently instead of mailing them indefinitely. And let real delivery reports—not guesswork or miracle badges—tell you which mailboxes have genuinely gone quiet.',
        ],
      },
    ],
  },
  {
    slug: 'plus-addressing-email-aliases-guide',
    title: 'Plus-Addressing and Email Aliases: What They Are and How to Handle Them',
    excerpt:
      'Why addresses like first.last+newsletter@outlook.com are completely valid, why people use them, and how poorly built forms break them.',
    category: 'Syntax & Standards',
    readTime: '6 min read',
    publishedAt: '18 November 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'If you have ever seen an email address containing a plus sign—such as hannah.jones+receipts@gmail.com or alex+shop@outlook.com—you have encountered plus-addressing, formally known as sub-addressing. Supported by Gmail, Outlook, Microsoft 365, iCloud, Proton, Fastmail, and many corporate mail servers, it allows a single inbox owner to create unlimited tagged variations without registering new accounts.',
          'Despite being standard and explicitly allowed under RFC email syntax specifications, an astonishing number of website forms still mistakenly reject the plus character as invalid.',
        ],
      },
      {
        heading: 'How Sub-Addressing Works',
        paragraphs: [
          'Everything between the plus sign (+) and the @ symbol acts as an optional label. When a message arrives at first.last+tag@outlook.com, the mail provider delivers it directly into the first.last@outlook.com inbox. Crucially, the recipient keeps the full tagged address visible in the To: header, which enables powerful everyday habits:',
        ],
        list: [
          'Automatic inbox organisation: People create rules to move anything sent to +newsletters into a reading folder and +receipts into an accounting label.',
          'Tracking unwanted sharing: Giving a company name+company@gmail.com reveals immediately if an address was passed on to a third party.',
          'Software testing: Developers legitimately test different accounts inside the same staging environment using one owned inbox.',
        ],
      },
      {
        heading: 'Why Naive Validation Hurts Genuine Users',
        paragraphs: [
          'Rejecting plus signs in sign-up forms frustrates privacy-conscious and technically literate customers—often the exact early adopters most likely to recommend your product. A valid email syntax checker must always allow the plus sign in the local part (while checking that it is paired with sensible formatting and not empty before the +).',
        ],
      },
      {
        heading: 'Nuanced Risk Scoring for Plus-Addressing',
        paragraphs: [
          'Does plus-addressing mean someone is high risk? On its own, definitely not. That is why a transparent risk score should assign only a very small informational bump (for example, +5 points) rather than flagging the address as dangerous.',
          'Where teams pay closer attention is duplicate detection during free trials or referral programmes. A single person could theoretically submit alex+trial1@gmail.com and alex+trial2@gmail.com as separate entries while still receiving mail in the same underlying inbox.',
        ],
        callout:
          'Never silently strip +tags from the stored address you email back to a customer. Respect the exact address they provided so their inbox filters continue working—use canonicalised base addresses only internally if you need duplicate abuse checks.',
      },
      {
        heading: 'Note on Dot-Insensitivity in Gmail',
        paragraphs: [
          'Gmail famously ignores dots inside the local part as well as plus tags, so first.last@gmail.com and firstlast@gmail.com route to the same account. Keep in mind this quirk is provider-specific—other mail systems treat dots as significant characters, so never assume dot-ignoring applies across custom business domains.',
        ],
      },
      {
        heading: 'Provider Support Differences to Keep in Mind',
        paragraphs: [
          'Although sub-addressing is widely supported today, not every email server behaves identically. Gmail, Outlook.com, Microsoft 365, iCloud Mail, Proton Mail, and Fastmail all support the plus sign out of the box. A few older corporate gateways or custom self-hosted mail servers use a hyphen or alternative separator instead, or disable sub-addressing completely.',
          'Because a browser cannot inspect a remote mail server’s configuration, syntax checkers treat the plus sign as valid whenever it appears sensibly inside the local part. Letting the address through ensures modern subscribers are never blocked unfairly. If a visitor uses a tagged address on an unsupported corporate domain, a confirmation email will surface that issue immediately.',
        ],
      },
      {
        heading: 'Best Practice for Modern Tools',
        paragraphs: [
          'Accept plus-addressed emails cleanly during syntax checks, surface a quiet informational note explaining the tag detected (for example, +tag), and keep the original input intact when exporting your contact list. Respecting how people choose to organise their own inbox builds quiet goodwill—and works alongside transparent duplicate review whenever fairness matters for trials or competitions.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-email-risk-signals',
    title: 'Understanding Email Risk Signals: Scoring Quality Without Guessing',
    excerpt:
      'Why a transparent 0 to 100 risk breakdown beats mysterious black-box verdicts—and how to interpret each signal accurately.',
    category: 'Risk Signals',
    readTime: '6 min read',
    publishedAt: '14 November 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Single-word verdicts like “Bad” or “Safe” hide the exact reasoning you need to make sensible decisions. One marketer running a consumer newsletter happily accepts free Gmail addresses and polite hello@ studio mailboxes; a SaaS billing team screening free trials treats a disposable domain paired with “asdf1234” very differently.',
          'A transparent 0–100 risk score solves that mismatch by showing every individual factor that adds or subtracts points—never presenting a mysterious black-box percentage disguised as mailbox certainty.',
        ],
      },
      {
        heading: 'Why Browser Risk Scores Start with a Small Baseline',
        paragraphs: [
          'In an honest local email checker, even a spotless address like clare.evans@company.co.uk does not pretend to score 0 with absolute certainty. Starting with a modest baseline (for example, 10 points, then subtracting points for clean syntax and custom domain structure) keeps the scale grounded: it reminds readers that local analysis cannot check whether a remote inbox is live.',
        ],
      },
      {
        heading: 'High-Weight Signals That Demand Attention',
        paragraphs: [
          'Certain findings strongly point to a problem regardless of industry:',
        ],
        list: [
          'Invalid syntax (+70): Missing @ symbols, spaces, broken dot placement, numeric TLDs, or length violations mean mail software cannot route the string at all.',
          'Disposable domains (+60): Known temporary inbox providers expire rapidly and frequently indicate throwaway sign-ups.',
          'Suspected domain typos (+32): Near-misses like gamil.com or .con usually mean an honest human mistake that will bounce unless corrected.',
        ],
      },
      {
        heading: 'Medium and Low-Weight Contextual Signals',
        paragraphs: [
          'Other factors are clues rather than deal-breakers, designed to work together:',
        ],
        list: [
          'Role-based prefixes (+18): Addresses such as admin@, support@, or noreply@ often route to teams or automated queues rather than one subscriber.',
          'Suspicious placeholder keywords (+14 to +24): Words like test, fake, asdf, qwerty, dummy, or sample strongly hint at throwaway form tests.',
          'Numbers-heavy local parts (+12) and complex domains (+10): Long strings of digits or multiple hyphens in a domain are mildly correlated with automated or temporary accounts.',
          'Free providers (+8) and plus-addressing (+5): Entirely legitimate for everyday people, flagged gently so teams can interpret them in context.',
          'Very short or unusually long local parts (+8): One-character placeholders or 40-character auto-generated strings are rarer and worth a quick glance.',
        ],
        callout:
          'Risk levels—Low (0–29), Medium (30–59), and High (60–100)—are triage bands, not permanent verdicts. Always inspect the breakdown table before taking action on a contact.',
      },
      {
        heading: 'Reading Signals in Combination',
        paragraphs: [
          'The real strength of transparent scoring appears when signals stack. A normal name on gmail.com scores comfortably in the Low band. A role-based address on a custom domain with clean syntax sits neatly near the lower end of Low or borderline Medium. Meanwhile, test12345@mailinator.com combines a suspicious keyword, heavy digits, and a disposable domain—shooting cleanly into High risk for an unmistakable reason.',
        ],
      },
      {
        heading: 'Calibrating Your Own Thresholds',
        paragraphs: [
          'Different organisations legitimately act on different score thresholds. A personal blog publishing a weekly essay might welcome every Low- and Medium-risk address whose syntax looks valid, pausing only to check disposable domains and typos. Conversely, a B2B software trial that suffers from repeated spam sign-ups might manually review every address scoring 45 or higher before provisioning extra credits.',
          'Because Bulk Mode exports every row’s numeric risk score alongside its human-readable notes in CSV format, you can sort and apply whatever threshold fits your business—without being forced into someone else’s rigid pass-or-fail filter.',
        ],
      },
      {
        heading: 'Building Better Habits Around Data Quality',
        paragraphs: [
          'When every scoring adjustment is written out plainly—no hidden AI guesswork, no fake “verified” badges, and no uploading private data to third-party servers—your team gains clear, defensible insight into every list you review. Transparent signals turn email hygiene from a black box into a calm, repeatable part of running a trustworthy website.',
        ],
      },
    ],
  },
];
