export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedAt: string;
  author: string;
  sections: BlogSection[];
}

export interface BlogSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  orderedList?: string[];
  afterParagraphs?: string[];
  callout?: string;
}

export const BLOG_POSTS_PART_1: BlogPost[] = [
  {
    slug: 'email-syntax-rules-explained',
    title: 'Email Syntax Rules Explained: What Makes an Address Format Valid',
    excerpt:
      'A practical guide to local parts, domain labels, length limits, dot placement, and why passing syntax checks does not guarantee mailbox delivery.',
    category: 'Syntax & Standards',
    readTime: '6 min read',
    publishedAt: '14 December 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Every time someone fills in a sign-up form, submits an enquiry, or imports a spreadsheet of contacts, the first line of defence against broken data is email syntax checking. Before you ever think about sending a message, you need to know whether the text string even resembles an email address. Yet email syntax rules are surprisingly nuanced, and poorly written checks either reject genuine people or allow obviously malformed inputs straight into your database.',
          'Understanding what makes an address structurally valid helps product teams, marketers, and developers build fairer forms and cleaner lists. It also clarifies the boundary between checking format rules locally in a browser and confirming whether a real mailbox exists on the far side of the internet.',
        ],
      },
      {
        heading: 'The Two Halves of Every Email Address',
        paragraphs: [
          'A standard email address consists of two primary parts separated by exactly one at-sign (@): the local part on the left and the domain part on the right. In the address sarah.clarke@example.co.uk, sarah.clarke is the local part and example.co.uk is the domain.',
          'Missing the @ symbol altogether is the most frequent input mistake when users paste a name or domain by accident. Conversely, entering two @ symbols—such as invalid@@example.com—breaks the separation between recipient and host server, so every mail transfer agent will reject it immediately.',
        ],
      },
      {
        heading: 'Length Limits Set by Email Standards',
        paragraphs: [
          'The technical specifications governing internet mail (principally RFC 5321 and RFC 5322) impose strict character ceilings that remain widely enforced across modern mail providers:',
        ],
        list: [
          'Local part maximum: 64 characters before the @ symbol. Anything longer is rejected by standard mail servers.',
          'Domain part maximum: 253 characters after the @ symbol, split into individual labels of no more than 63 characters each.',
          'Total address maximum: 254 characters in practical SMTP routing, even though an older specification occasionally caused confusion by quoting 320.',
        ],
        afterParagraphs: [
          'Real-world addresses rarely come close to these ceilings, so any entry exceeding them is almost always caused by a copy-paste mishap—such as two addresses accidentally joined together without a comma or space.',
        ],
      },
      {
        heading: 'Dots, Hyphens, and Allowed Characters',
        paragraphs: [
          'Many frustrating validation bugs stem from dot placement and punctuation rules. In unquoted local parts—which account for virtually every consumer and business address on the web—dots are permitted only as separators inside the name. They cannot appear at the very start (.alex@example.com), at the very end (alex.@example.com), or back-to-back (alex..smith@example.com).',
          'Standard characters permitted in the local part include ASCII letters (A–Z, a–z), digits (0–9), and common symbols such as dots, hyphens, underscores, and plus signs (! # $ % & \' * + - / = ? ^ _ ` { | } ~). Spaces, commas, angle brackets, and quotes inside ordinary unquoted addresses are rejected by most web forms and mail systems.',
          'On the right side of the @ symbol, domain labels follow stricter DNS rules. Each label separated by a dot may contain only letters, digits, and hyphens. A label cannot begin or end with a hyphen (for example, -company.com or company-.com is invalid), and consecutive dots are forbidden.',
        ],
      },
      {
        heading: 'Top-Level Domains and Modern Expectations',
        paragraphs: [
          'The final label in the domain—such as .com, .org, .co.uk, or .studio—is the top-level domain (TLD). Although intranet mail servers can technically route to single-label hosts like localhost, public internet email addresses always require at least one dot and a plausible TLD.',
          'Modern syntax checkers look for a TLD that is at least two characters long and not purely numeric. Checking only for a fixed shortlist of .com, .net, and .org is a classic error that wrongly rejects legitimate newer domains like .agency, .io, .london, and .digital. Internationalised domain names also appear in encoded Punycode form beginning with xn--, so sensible syntax validators allow those alongside alphabetic TLDs.',
        ],
        callout:
          'Important reminder: “Syntax looks valid” only confirms that an address follows structural formatting rules. A browser-only checker never runs DNS, MX, or SMTP checks, so it cannot tell you whether the domain is registered or whether the mailbox exists.',
      },
      {
        heading: 'Case Sensitivity and Normalisation',
        paragraphs: [
          'Technically, RFC standards allow mail servers to treat the local part as case-sensitive, meaning Alex@example.com and alex@example.com could theoretically belong to different people. In practice, almost every commercial email provider ignores case entirely. Domain names are always case-insensitive.',
          'When deduplicating an email list, normalising addresses to lowercase prevents you from keeping duplicate copies of the same contact. At the same time, it is polite to show a gentle note rather than marking uppercase letters as an error, because mobile keyboards routinely capitalise the first letter of an email field.',
        ],
      },
      {
        heading: 'Putting Syntax Checks in Perspective',
        paragraphs: [
          'Clean syntax checking catches obvious typos, broken spreadsheets, and stray whitespace instantaneously without transmitting private addresses to any third-party server. Pairing strict format validation with typo hints, disposable domain screening, and transparent risk notes gives you a practical first filter before you ever rely on confirmation emails or double opt-in.',
        ],
      },
    ],
  },
  {
    slug: 'disposable-temporary-emails-guide',
    title: 'Disposable and Temporary Emails: How They Work and Why They Skew Sign-Ups',
    excerpt:
      'Learn how throwaway inbox services operate, where they legitimately protect privacy, and how teams handle them without punishing cautious visitors.',
    category: 'Risk Signals',
    readTime: '6 min read',
    publishedAt: '11 December 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Disposable email addresses—also known as temporary, burner, or throwaway inboxes—let anyone generate a working inbox in seconds with no registration or password. Services such as Mailinator, 10MinuteMail, Guerrilla Mail, YOPmail, and Temp-Mail keep those addresses alive for anywhere between ten minutes and a few days before discarding all incoming messages.',
          'For ordinary people testing an unfamiliar website or downloading a single PDF without wanting years of follow-up marketing, throwaway addresses feel entirely rational. For site owners trying to run fair free trials, reliable newsletters, or trustworthy communities, they create distinct operational headaches.',
        ],
      },
      {
        heading: 'How Throwaway Mail Services Operate',
        paragraphs: [
          'Most disposable providers register dozens or hundreds of domains and configure their mail servers to accept messages for virtually any local part—often called a catch-all configuration. Because the mailbox does not need to be provisioned in advance, visiting a disposable mail page simply displays whatever mail arrives for that random string.',
          'Some providers rotate domains frequently to evade static blocklists, and many operate multiple mirror domains pointing to the same underlying inbox infrastructure. That is why a comprehensive local list checks both the exact domain and any subdomain belonging to a known disposable provider.',
        ],
      },
      {
        heading: 'Why Disposable Addresses Affect Lists and Metrics',
        paragraphs: [
          'Leaving unflagged disposable addresses in a mailing list or product database affects several practical outcomes:',
        ],
        list: [
          'Rising bounce rates: Once a temporary domain retires or blocks further traffic, future messages generate hard bounces that can damage your sender reputation.',
          'Distorted engagement numbers: Nobody reads promotional newsletters sent to an inbox they closed ten minutes after grabbing a discount code, dragging down open and click rates.',
          'Free-trial and coupon abuse: Single-use sign-ups make it effortless to claim repeated trial periods, referral bonuses, or introductory vouchers.',
          'Unreachable account recovery: If a genuine visitor forgets their password after using a temporary address, they are permanently locked out.',
        ],
      },
      {
        heading: 'Detection Trade-Offs and Honest Limits',
        paragraphs: [
          'Local disposable detection works by comparing the domain portion of an email address against a curated list of known temporary mail providers. Because the lookup runs right in your browser, it is instant, private, and free of external API latency.',
          'Honesty matters here too: no static list can capture every single burner domain on earth. New disposable domains appear daily, and privacy-focused forwarding aliases (like Apple Hide My Email or DuckDuckGo Email Protection) sit in a grey area—they forward mail to a real person’s inbox, so classifying them as disposable throwaways is misleading and unfair.',
        ],
        callout:
          'Privacy forwarding aliases are not the same as public throwaway inboxes. Treat disposable flags as risk signals tailored to your use case rather than assuming every alias user is acting in bad faith.',
      },
      {
        heading: 'A Measured Policy for Handling Disposable Domains',
        paragraphs: [
          'Rather than displaying an aggressive error message, consider matching your response to the stakes of the interaction:',
        ],
        orderedList: [
          'Low-stakes downloads and newsletters: Allow or softly remind visitors that disposable addresses cannot receive ongoing updates or password resets.',
          'Account creation and paid trials: Ask for a permanent personal or work email address, explaining clearly how their address will be used and offering a straightforward unsubscribe promise.',
          'Existing imported lists: Flag disposable domains in bulk exports so you can quarantine them before launching a major email campaign.',
        ],
      },
      {
        heading: 'Balancing Privacy Respect with Data Hygiene',
        paragraphs: [
          'Many people turn to disposable emails simply because websites make unsubscribing awkward or sell customer lists. Offering transparent privacy notices, avoiding unnecessary sign-up walls, and running a quick local risk check helps keep both your contact list healthy and your visitors respected.',
        ],
      },
    ],
  },
  {
    slug: 'role-based-email-addresses-explained',
    title: 'Role-Based Email Addresses: When Shared Inboxes Matter for Outreach',
    excerpt:
      'What prefixes like info@, support@, billing@, and admin@ actually mean, why they behave differently from personal inboxes, and how to handle them sensibly.',
    category: 'List Hygiene',
    readTime: '6 min read',
    publishedAt: '08 December 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'A role-based email address represents a department, function, or shared mailbox rather than a single named individual. Common examples include admin@, support@, info@, sales@, contact@, help@, billing@, hr@, jobs@, office@, enquiries@, and hello@. System addresses such as postmaster@, webmaster@, abuse@, noreply@, and no-reply@ also belong in this group.',
          'Role-based addresses are completely legitimate and often essential for running an organisation. Yet treating them identically to personal mailboxes can create deliverability, consent, and complaint issues—especially for bulk newsletters and cold outreach.',
        ],
      },
      {
        heading: 'Why Shared Inboxes Behave Differently',
        paragraphs: [
          'Because multiple employees often monitor a single shared inbox, the person who signed up using office@example.co.uk may not be the same colleague reading your email three months later. That handoff creates three predictable patterns:',
        ],
        list: [
          'Higher spam-complaint risk: Unfamiliar colleagues may click “Report spam” because they do not remember subscribing.',
          'Unclear consent under privacy frameworks: Under UK GDPR and similar laws, demonstrating informed consent from an individual is harder when the address belongs to a general distribution group.',
          'Automated replies and tickets: Sending marketing messages to support@ or billing@ frequently opens automatic helpdesk tickets that waste staff time.',
        ],
      },
      {
        heading: 'Distinguishing Unmonitored System Addresses',
        paragraphs: [
          'Not all role-based prefixes carry the same meaning. It helps to group them mentally into practical buckets:',
        ],
        list: [
          'Do-not-reply addresses (noreply@, no-reply@, donotreply@): Never add these to a newsletter or outreach list—they are configured to discard replies and rarely belong to a real reader.',
          'Technical and compliance addresses (postmaster@, abuse@, webmaster@, security@, privacy@): Intended solely for operational, legal, or abuse notices, never for promotions.',
          'Departmental queues (billing@, support@, hr@, jobs@, orders@): Routed to specific workflows; keep them for relevant transactional correspondence only.',
          'Front-door addresses (hello@, team@, office@, enquiries@, contact@): Commonly used by small businesses, freelancers, and local studios as their primary inbox.',
        ],
      },
      {
        heading: 'Why You Should Not Blindly Delete Every Role Address',
        paragraphs: [
          'It is tempting to run a filter, highlight every role-based entry, and press delete. For large B2B lists targeting enterprise decision-makers, suppressing generic addresses like info@ often makes sense. However, for small independent firms, tradespeople, charities, or local venues, hello@ or enquiries@ may genuinely be the founder’s daily inbox.',
          'Instead of automatic deletion, segment role-based addresses into a separate review column. That way you can exclude noreply@ and abuse@ immediately while manually deciding whether studio@ or enquiries@ fits your communication.',
        ],
        callout:
          'Smart segmentation beats blunt filtering: reviewing role-based addresses in context protects legitimate small-business relationships while reducing spam complaints.',
      },
      {
        heading: 'How Plus-Addressing Interacts with Role Prefixes',
        paragraphs: [
          'Sometimes a shared inbox receives tagged variants such as billing+suppliers@company.co.uk or info+events@example.org. Checking the base local part before the plus sign ensures your syntax and risk review still recognises the underlying shared mailbox rather than treating the alias as a brand-new named person.',
          'The same principle applies when auditing spreadsheets imported from several web forms: standardising to the base prefix helps you group shared department addresses accurately without discarding the recipient’s original tagged string when sending transactional correspondence.',
        ],
      },
      {
        heading: 'Handling Role-Based Addresses in Registration Forms',
        paragraphs: [
          'When designing a customer sign-up form, think carefully before blocking role prefixes outright. Many small charities, tradespeople, parish councils, and independent studios use enquiries@ or office@ as their main day-to-day inbox. If you reject those addresses with a hard error, you may quietly lose genuine customers who simply do not have a personal company domain mailbox.',
          'A friendlier pattern is to accept the address while displaying a brief, polite note reminding the visitor that confirmation links and password resets will be visible to anyone who shares that mailbox. That protects account security without introducing needless friction.',
        ],
      },
      {
        heading: 'Practical Next Steps for Clean Lists',
        paragraphs: [
          'When reviewing an export from a CSV spreadsheet or CRM, filter by the role-based flag first. Remove obvious system mailboxes like mailer-daemon@ and noreply@, confirm transactional-only addresses stay out of promotional blasts, and run a polite re-confirmation message before messaging older shared inboxes. Taking ten minutes to review these entries manually protects both your sender reputation and your relationships with real businesses.',
        ],
      },
    ],
  },
  {
    slug: 'free-vs-business-email-domains',
    title: 'Free vs Business Email Domains: Assessing Trust and Context',
    excerpt:
      'How consumer providers like Gmail, Outlook, Yahoo, and Proton compare with custom business domains—and why context always determines the right call.',
    category: 'Risk Signals',
    readTime: '6 min read',
    publishedAt: '05 December 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Classifying an email domain as either a free consumer provider or a custom business domain is one of the simplest yet most misunderstood signals in email quality checks. Addresses ending in gmail.com, yahoo.co.uk, outlook.com, hotmail.com, icloud.com, proton.me, aol.com, gmx.com, or zoho.com belong to widely used free providers, whereas addresses on a company-owned domain such as anna@northbridge-design.co.uk represent custom domains.',
          'Knowing which category an address falls into helps you interpret leads and sign-ups more accurately—provided you do not confuse “free provider” with “untrustworthy person”.',
        ],
      },
      {
        heading: 'What a Free Provider Domain Actually Signals',
        paragraphs: [
          'Billions of genuine individuals, students, freelancers, and consumers rely on free email services every day. A Gmail or iCloud address carries virtually zero stigma for newsletters, e-commerce orders, event registrations, or consumer apps. On the contrary, major free providers maintain strong spam filtering and reliable infrastructure.',
          'Where a free provider merits mild extra weight in a risk score is specifically in high-trust business contexts: enterprise software demos, wholesale supplier applications, B2B quote requests, or partner onboarding. Because anyone can register a free account in under two minutes with minimal identity proof, organisations sometimes ask B2B leads for a work domain simply to verify company affiliation.',
        ],
      },
      {
        heading: 'What a Custom Business Domain Signals',
        paragraphs: [
          'Operating a custom domain involves purchasing DNS registration, configuring MX records, and usually paying for hosted email. That modest investment acts as a mild positive signal of accountability and permanence.',
          'Still, a custom domain is not a golden ticket. Spammers and disposable inbox services register custom domains too, and some small firms let old domains expire without updating contact records. Even more importantly, a syntax checker cannot confirm that a custom domain has active DNS or MX records—it simply observes that the domain does not appear in a list of known free or disposable providers.',
        ],
      },
      {
        heading: 'Regional Free Providers Worth Remembering',
        paragraphs: [
          'If your audience spans the United Kingdom, Europe, or Asia, free and ISP-hosted email lists go well beyond Gmail and Outlook. Domains such as btinternet.com, sky.com, virginmedia.com, talktalk.net, yahoo.co.uk, hotmail.co.uk, web.de, t-online.de, orange.fr, yandex.com, and mail.com all represent everyday consumer inboxes.',
          'Checking a broad international list ensures regional customers are accurately classified rather than mislabelled as corporate domains simply because they do not use a US-dominant provider.',
        ],
        callout:
          'Avoid blocking free providers outright unless your product strictly serves corporate IT domains. Many solo founders, consultants, and contractors legitimately run their entire business from a Gmail or Proton address.',
      },
      {
        heading: 'Using Domain Type Productively',
        paragraphs: [
          'Instead of rejecting free email addresses, use domain classification to tailor your workflow:',
        ],
        list: [
          'Lead routing: Send corporate domain enquiries directly to B2B sales queues while routing consumer addresses through standard self-serve onboarding.',
          'Risk context: Combine domain type with other signals—a free provider paired with a normal human name is low risk, whereas a free provider paired with “test123” and random digits warrants closer review.',
          'Form UX: If you genuinely prefer a work email for a B2B demo, explain why politely (“Please use your work email so we can attach the quote to your organisation”) rather than displaying a cryptic error.',
        ],
      },
      {
        heading: 'Privacy-Focused Email Providers Are Growing Rapidly',
        paragraphs: [
          'In recent years, an increasing number of thoughtful professionals have moved away from ad-supported inboxes toward privacy-focused providers such as Proton Mail (proton.me and protonmail.com), Fastmail, Tuta (tutanota.com), and HEY. Although these domains appear on free-provider lists alongside Gmail and Outlook, their owners often pay annual subscriptions and take inbox security seriously.',
          'Treating privacy-focused domains as suspicious or low-quality is a mistake. A balanced risk score notes simply that the domain belongs to a public consumer provider—adding a modest contextual adjustment—rather than penalising users who care about privacy.',
        ],
      },
      {
        heading: 'Context Over Stereotypes',
        paragraphs: [
          'Domain classification is most useful when treated as descriptive context rather than a verdict. Read it alongside syntax validity, typo warnings, role-based prefixes, and disposable screening to build a balanced picture of every contact. Remember also that a local browser tool determines domain type purely by comparing the domain string against curated lists—it cannot confirm who owns the company domain or whether its mail servers are currently accepting messages.',
        ],
      },
    ],
  },
  {
    slug: 'common-email-typos-and-fixes',
    title: 'Common Email Typos and How Edit-Distance Suggestions Catch Them',
    excerpt:
      'Why fast typists turn gmail.com into gamil.com or .com into .con, how Damerau-Levenshtein matching spots near-misses, and why human confirmation matters.',
    category: 'Syntax & Standards',
    readTime: '6 min read',
    publishedAt: '02 December 2026',
    author: 'Editorial Team',
    sections: [
      {
        paragraphs: [
          'Syntax validation alone cannot stop one of the costliest sources of lost emails: a single-character typo in a domain name. Every address like sarah@gamil.com, mark@hotmial.com, david@outlok.com, or info@company.con looks perfectly valid under RFC formatting rules. It has one @ symbol, safe characters, sensible lengths, and a plausible TLD—yet mail sent to it will either bounce or land in a completely unrelated stranger’s domain.',
          'Catching these subtle near-misses right at the point of entry saves lost sign-ups, prevents avoidable password-reset failures, and quietly protects your bounce rate.',
        ],
      },
      {
        heading: 'The Four Types of Everyday Domain Typos',
        paragraphs: [
          'Watching real-world form submissions reveals a remarkably consistent set of keyboard slips, especially on mobile touchscreens:',
        ],
        list: [
          'Transpositions (swapped adjacent letters): gamil.com, gmial.com, hotmial.com, icluod.com, and protonmial.com.',
          'Missing characters (dropped letters): gmai.com, outlok.com, icoud.com, yaho.com, and gmail.co instead of gmail.com.',
          'Extra doubled characters (lingering keypresses): yahooo.com, gmaill.com, outloook.com, and gmail.comm.',
          'Adjacent-key substitutions (slipping one key sideways): .con (N next to M), .cmo, .vom (V next to C), and gnail.com.',
        ],
      },
      {
        heading: 'How Edit-Distance Matching Works',
        paragraphs: [
          'Computer scientists measure how close two strings are by counting the minimum number of edits needed to turn one into the other. While classic Levenshtein distance counts insertions, deletions, and substitutions, Damerau-Levenshtein distance adds a fourth operation: swapping two adjacent characters.',
          'That fourth rule makes a remarkable difference for email typos. Comparing gmial.com to gmail.com gives a Levenshtein distance of 2, whereas Damerau-Levenshtein recognises the single transposed pair (ia ↔ ai) as distance 1. Matching a domain against a curated list of popular providers within distance 1 (for short domains) or distance 2 (for longer domains) reliably catches real mistakes without relying on external servers.',
        ],
      },
      {
        heading: 'Why TLD Typo Tables Add Extra Safety',
        paragraphs: [
          'Edit-distance matching against big providers will not help with a custom business domain like bookings@oakwood-bakery.con, because oakwood-bakery.com is not in any public provider list. Pairing edit-distance checks with a dedicated TLD typo table—flagging endings such as .con, .cmo, .vom, .xom, .nett, and .orgg—catches those mistakes on custom business domains too.',
        ],
        callout:
          'Never auto-correct an email address silently without telling the user. Real domains occasionally resemble major providers (for example, legitimate country-code domains or niche brands). Always ask “Did you mean…?” and let the person apply the fix with one click.',
      },
      {
        heading: 'Handling Rare False Positives Gracefully',
        paragraphs: [
          'Short domains and unusual company names can occasionally sit one or two edits away from a household provider. For example, a boutique consultancy using a four-letter custom domain might closely resemble a major consumer host purely by coincidence. That is why clear wording matters: labelling a match as “Typo suspected” with a gentle suggestion preserves user trust.',
          'In Bulk Mode, reviewing the Typo Suspected filter gives you a quick, scannable shortlist to inspect before sending a campaign. Because every original address stays untouched until you choose to replace it, you remain firmly in control of your data.',
        ],
      },
      {
        heading: 'The Real Cost of Leaving Typos Unchecked',
        paragraphs: [
          'A single mistyped address looks harmless in isolation, yet across thousands of newsletter sign-ups or customer invoices those small slips add up quickly. Support teams spend time chasing missing receipts, new customers wonder why their welcome email never arrived, and repeated bounces to non-existent domains gradually weigh on your sending reputation.',
          'Spotting obvious domain typos locally before a message is ever queued costs nothing and requires zero third-party data sharing.',
        ],
      },
      {
        heading: 'Better Form Habits That Prevent Typos Early',
        paragraphs: [
          'Beyond suggestion prompts, simple interface touches go a long way: turn off aggressive auto-capitalisation and auto-correct on email inputs, trim stray leading or trailing spaces automatically, use type="email" for appropriate mobile keyboards, and confirm critical addresses by sending a real welcome or confirmation link.',
        ],
      },
    ],
  },
];
