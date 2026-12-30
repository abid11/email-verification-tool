import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Info,
  X,
} from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { FAQ_ITEMS } from '../data/faqData';
import { DISPOSABLE_DOMAINS, FREE_PROVIDER_DOMAINS, ROLE_BASED_PREFIXES } from '../lib/emailLists';
import { BulkChecker } from './BulkChecker';
import { SingleChecker } from './SingleChecker';

interface HomePageProps {
  mode: 'single' | 'bulk';
  onModeChange: (mode: 'single' | 'bulk') => void;
  onNavigate: (path: string) => void;
}

export function HomePage({ mode, onModeChange, onNavigate }: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const features = [
    {
      title: 'Detailed syntax inspection',
      description:
        'Checks missing or multiple @ symbols, spaces, dot placement, allowed characters, local-part (>64) and total (>254) limits, hyphen rules, and TLD formatting.',
    },
    {
      title: 'Disposable domain list',
      description: `Screens against ${DISPOSABLE_DOMAINS.size} built-in temporary and throwaway mail domains—including subdomains of known disposable providers—entirely offline.`,
    },
    {
      title: 'Role-based & system prefixes',
      description: `Identifies ${ROLE_BASED_PREFIXES.size} shared and automated prefixes such as admin, support, info, sales, billing, enquiries, noreply, postmaster, and abuse.`,
    },
    {
      title: 'Free vs business domains',
      description: `Classifies ${FREE_PROVIDER_DOMAINS.size} consumer and regional ISP domains (Gmail, Outlook, Yahoo, iCloud, Proton, BT, Sky, and more) against custom domains.`,
    },
    {
      title: 'Edit-distance typo hints',
      description:
        'Spots frequent provider misspellings and TLD slips (.con, .cmo, .vom) via Damerau-Levenshtein matching, with a one-click prompt to apply the suggestion.',
    },
    {
      title: 'Bulk cleaning & CSV/TXT export',
      description:
        'Handles 1,000+ rows locally with deduplication, prose extraction, search, sorting, filtering, valid-syntax copy, and formula-safe CSV and TXT downloads.',
    },
  ];

  const featuredPosts = BLOG_POSTS.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      {/* Hero section */}
      <section className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
          Check Email Syntax &amp; Risk Online Free
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
          Inspect email formatting, disposable domains, role-based prefixes, free providers,
          suspected typos, and a transparent 0–100 risk score. Fast, private, and free—no sign-up
          required.
        </p>
      </section>

      {/* Honest limitation disclaimer banner */}
      <div
        role="note"
        aria-label="Important verification limitation"
        className="mt-6 p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3"
      >
        <Info className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-amber-950 leading-relaxed">
          <strong className="font-semibold">Honest limitation:</strong> A web browser cannot verify
          whether a mailbox actually exists or can receive email.{' '}
          <strong className="font-semibold">
            No SMTP, MX, or DNS mailbox check is performed.
          </strong>{' '}
          All checks run locally in your browser—your email addresses are never sent to a server.
        </p>
      </div>

      {/* Mode switcher */}
      <section id="checker" className="mt-8">
        <div
          role="tablist"
          aria-label="Email checker mode"
          className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg mb-5"
        >
          <button
            type="button"
            role="tab"
            id="tab-single"
            aria-selected={mode === 'single'}
            aria-controls="panel-single"
            onClick={() => onModeChange('single')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'single'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Single Email Checker
          </button>
          <button
            type="button"
            role="tab"
            id="tab-bulk"
            aria-selected={mode === 'bulk'}
            aria-controls="panel-bulk"
            onClick={() => onModeChange('bulk')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'bulk'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bulk List Checker
          </button>
        </div>

        <div
          id={mode === 'single' ? 'panel-single' : 'panel-bulk'}
          role="tabpanel"
          aria-labelledby={mode === 'single' ? 'tab-single' : 'tab-bulk'}
        >
          {mode === 'single' ? <SingleChecker /> : <BulkChecker />}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-20 pt-14 border-t border-slate-200" aria-labelledby="how-it-works-heading">
        <div className="max-w-2xl">
          <h2 id="how-it-works-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            How local email checking works
          </h2>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Every rule executes inside your browser tab in milliseconds with zero network requests.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-mono text-xs font-semibold text-brand-700">01</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Paste one address or a list
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Enter a single email to inspect every structural detail, or switch to Bulk List Checker
              to paste CSV lines, comma-separated entries, or raw text paragraphs containing emails.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold text-brand-700">02</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Inspect rules and risk factors
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Review syntax findings, disposable and role-based matches, provider type, and
              suspected typos—each mapped to exact positive or negative points on the 0–100 scale.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold text-brand-700">03</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Fix typos and export cleanly
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Apply suggested domain corrections in one click, copy your valid-syntax addresses, or
              download a structured CSV report or TXT list directly to your device.
            </p>
          </div>
        </div>
      </section>

      {/* Honest comparison: what we do vs don't do */}
      <section className="mt-20 pt-14 border-t border-slate-200" aria-labelledby="honest-scope-heading">
        <div className="max-w-2xl">
          <h2 id="honest-scope-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            What this tool checks—and what it cannot
          </h2>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Clear boundaries matter more than inflated accuracy claims.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-base font-semibold text-emerald-900 mb-4">
              Included in local browser checks
            </h3>
            <ul className="space-y-3 text-sm text-slate-700">
              {[
                'RFC-aligned syntax rules (length, dots, hyphens, @ count, TLD format)',
                'Built-in disposable and temporary email domain matching',
                'Role-based prefix detection (admin, support, info, noreply, etc.)',
                'Free consumer provider vs custom/business domain classification',
                'Damerau-Levenshtein typo suggestions with one-click apply',
                'Transparent 0–100 risk score with every factor explained',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-base font-semibold text-slate-900 mb-4">
              Not performed in the browser
            </h3>
            <ul className="space-y-3 text-sm text-slate-700">
              {[
                'SMTP mailbox handshakes or RCPT TO existence probes',
                'Live DNS lookups or MX mail-server record verification',
                'Catch-all (accept-all) domain detection',
                'Inbox quota, disabled account, or auto-responder checks',
                'Real-time spam-trap database queries',
                'Any server upload, logging, or guarantee of deliverability',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="mt-20 pt-14 border-t border-slate-200" aria-labelledby="features-heading">
        <div className="max-w-2xl">
          <h2 id="features-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Built for practical list hygiene
          </h2>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Lightweight, accessible, and offline-ready after the page loads.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {features.map((feature) => (
            <div key={feature.title} className="pt-4 border-t border-slate-200">
              <h3 className="font-display text-base font-semibold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ accordion */}
      <section className="mt-20 pt-14 border-t border-slate-200" aria-labelledby="faq-heading">
        <div className="max-w-2xl">
          <h2 id="faq-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Frequently asked questions
          </h2>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Plain answers about syntax rules, privacy, risk scoring, and technical limits.
          </p>
        </div>

        <div className="mt-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    id={`faq-trigger-${idx}`}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={`faq-panel-${idx}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${idx}`}
                    className="px-5 sm:px-6 pb-5 text-sm leading-relaxed text-slate-600 max-w-3xl"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest guides from the blog */}
      <section className="mt-20 pt-14 border-t border-slate-200" aria-labelledby="guides-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="guides-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Email hygiene guides
            </h2>
            <p className="mt-2 text-slate-600">
              Ten practical articles on syntax standards, disposable domains, typos, and honest list care.
            </p>
          </div>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="text-sm font-semibold text-brand-700 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Read all 10 guides →
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col"
            >
              <p className="text-xs text-slate-500">
                {post.category}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {post.readTime}
              </p>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 leading-snug">
                <a
                  href={`/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${post.slug}`);
                  }}
                  className="hover:text-brand-700 transition-colors"
                >
                  {post.title}
                </a>
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                {post.excerpt}
              </p>
              <a
                href={`/blog/${post.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${post.slug}`);
                }}
                className="mt-4 text-sm font-medium text-brand-700 hover:underline underline-offset-4 self-start"
              >
                Read article
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
