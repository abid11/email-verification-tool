import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';

interface PageProps {
  onNavigate: (path: string, mode?: 'single' | 'bulk') => void;
}

export function AboutPage({ onNavigate }: PageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        About Email Verification Tool
      </h1>
      <div className="article-prose mt-6">
        <p>
          Email Verification Tool is a free, browser-based utility designed to inspect email syntax,
          identify disposable and temporary domains, flag role-based prefixes, classify free versus
          custom business domains, suggest fixes for common typing errors, calculate a transparent
          0 to 100 risk score, and perform live DNS MX lookups via Google Public DNS (
          <code>dns.google</code>).
        </p>

        <h2>Why honesty comes first</h2>
        <p>
          Many free websites claim to “verify” an email address instantly from a browser page while
          stamping green “Deliverable” badges on every valid-looking string. Technically, a web
          browser can query public DNS-over-HTTPS resolvers such as <code>dns.google</code> for MX
          records, but it cannot open raw SMTP connections on port 25 to probe an individual mailbox.
        </p>
        <p>
          Even when valid MX records exist, a mail server can still reject a recipient—for example
          returning <code>554 5.7.1 Relay access denied</code> if the mailbox or domain is not
          provisioned on that server. That is why we never label an address “verified” or
          “deliverable”.
        </p>

        <h2>Privacy-first domain lookups</h2>
        <p>
          All syntax validation, disposable matching, role checks, typo detection, and risk scoring
          run locally inside your browser tab. When a DNS MX lookup runs, <strong>only the domain
          name</strong> (never the full email address) is sent to <code>dns.google</code>.
        </p>

        <h2>Who this tool is built for</h2>
        <ul>
          <li>
            <strong>Small business owners and marketers</strong> preparing clean spreadsheets before
            importing contacts into a newsletter platform.
          </li>
          <li>
            <strong>Developers and QA testers</strong> double-checking syntax rules, DNS MX setup,
            plus-addressing support, and edge cases.
          </li>
          <li>
            <strong>Operations teams</strong> who want quick typo suggestions, missing-MX checks,
            and disposable domain flags without uploading customer lists to third-party APIs.
          </li>
        </ul>

        <h2>No accounts, no fees, no tracking before consent</h2>
        <p>
          You do not need to create an account or supply an API key. Syntax and risk rules load with
          the page, and Bulk Mode lets you switch DNS MX lookups on or off whenever you choose.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/', 'single')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors cursor-pointer"
        >
          Open Single Checker
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/', 'bulk')}
          className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
        >
          Open Bulk Checker
        </button>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: 30 December 2026</p>

      <div className="article-prose mt-6">
        <blockquote>
          Short summary: Syntax checks, risk scoring, and list exports run locally inside your
          browser. Live DNS MX lookups send <strong>only the domain name</strong> (never the full
          email address) to Google Public DNS (<code>dns.google</code>). No SMTP handshake is
          performed, and full email addresses are never sent to our servers.
        </blockquote>

        <h2>1. Local syntax and risk analysis</h2>
        <p>
          Both Single Email Checker and Bulk List Checker perform syntax validation, disposable
          domain matching, role-based checks, free-provider classification, typo suggestions,
          deduplication, sorting, and CSV/TXT exports entirely in client-side JavaScript inside your
          browser.
        </p>

        <h2>2. Live DNS MX lookups (domain only)</h2>
        <p>
          When checking a syntax-valid address in Single Mode—or when “Check MX for unique domains”
          is enabled in Bulk Mode—your browser sends a CORS-enabled DNS-over-HTTPS query to{' '}
          <code>https://dns.google/resolve?name=DOMAIN&amp;type=MX</code>. Only the domain portion
          after the <code>@</code> sign is transmitted; the local part and full email address are
          never included in that request. Standard Google Public DNS privacy terms apply to DNS
          queries made to <code>dns.google</code>.
        </p>
        <p>
          No SMTP handshake is performed, so an MX lookup only reports DNS routing records—it cannot
          confirm whether a mailbox exists or will avoid errors such as{' '}
          <code>554 Relay access denied</code>.
        </p>

        <h2>3. Browser localStorage</h2>
        <p>We use your browser’s <code>localStorage</code> for two limited purposes:</p>
        <ul>
          <li>
            <strong>Recent checks history:</strong> When you inspect individual email addresses, up
            to 12 recent entries are stored locally in your browser so you can reopen them quickly.
            You can delete this history anytime with the “Clear history” button.
          </li>
          <li>
            <strong>Cookie and storage preference:</strong> Your Accept or Decline choice from the
            consent banner is stored locally so the prompt does not reappear on every page load.
          </li>
        </ul>

        <h2>4. Cookies and analytics</h2>
        <p>
          No tracking scripts, advertising pixels, or third-party analytics run before consent—and
          this application itself makes zero tracking calls. If you decline optional storage via the
          consent banner, only your preference flag is kept to honour your choice.
        </p>

        <h2>5. External fonts and hosting</h2>
        <p>
          When online, this site requests web fonts from Google Fonts to render typography clearly.
          Static hosting providers (such as Vercel) may record standard anonymous HTTP request logs
          (such as page URL and timestamp) necessary to serve the web page reliably. No email
          addresses entered into the tool are included in page URLs or server requests.
        </p>

        <h2>6. Contact form</h2>
        <p>
          Our Contact page uses a standard <code>mailto:</code> link that opens your own email
          client. We do not store contact form submissions in a hidden backend database.
        </p>
      </div>
    </div>
  );
}

const CONTACT_EMAIL = 'hello@example.com';

export function ContactPage() {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('Feedback on Email Verification Tool');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject.trim() || 'Feedback on Email Verification Tool'
  )}&body=${encodeURIComponent(
    `${message.trim()}${name.trim() ? `\n\n— ${name.trim()}` : ''}`
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        Contact
      </h1>
      <p className="mt-3 text-base text-slate-600 leading-relaxed">
        Found a syntax edge case, a missing disposable domain, or a typo rule to suggest? This form
        opens your default email app directly using a <code className="font-mono text-sm bg-slate-200 px-1.5 py-0.5 rounded">mailto:</code>{' '}
        link—there is no backend server collecting your message.
      </p>

      <div className="mt-6 p-4 rounded-lg bg-slate-100 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-800">
          <Mail className="w-4 h-4 text-brand-700 shrink-0" aria-hidden="true" />
          <span className="font-mono">{CONTACT_EMAIL}</span>
          <span className="text-xs text-slate-500">(replace before publishing)</span>
        </div>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer self-start sm:self-auto"
        >
          {copiedEmail ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              Copied address
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy address
            </>
          )}
        </button>
      </div>

      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Your name (optional)
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Taylor"
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-800 mb-1.5">
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800 mb-1.5">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share a domain suggestion, syntax bug, or general feedback…"
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 resize-y"
          />
        </div>

        <a
          href={mailtoHref}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          Open in email app
        </a>
      </div>
    </div>
  );
}
