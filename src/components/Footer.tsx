interface FooterProps {
  onNavigate: (path: string, mode?: 'single' | 'bulk') => void;
  onResetCookies: () => void;
}

export function Footer({ onNavigate, onResetCookies }: FooterProps) {
  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    mode?: 'single' | 'bulk'
  ) => {
    e.preventDefault();
    onNavigate(path, mode);
  };

  return (
    <footer className="border-t border-slate-200 bg-white mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/', 'single')}
              className="font-display text-base font-bold text-slate-900 hover:text-brand-700 transition-colors"
            >
              Email Verification Tool
            </a>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 max-w-sm">
              Free email syntax, risk, and live DNS MX checker. Syntax and risk run locally; only
              the domain (never the full email address) is queried via dns.google for MX records. No
              SMTP handshake is performed, so mailbox existence is not guaranteed.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-slate-900">Tools</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/', 'single')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Single Checker
                </a>
              </li>
              <li>
                <a
                  href="/#bulk"
                  onClick={(e) => handleLink(e, '/', 'bulk')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Bulk Checker
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">Resources</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleLink(e, '/blog')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  All Blog Articles (10)
                </a>
              </li>
              <li>
                <a
                  href="/blog/email-syntax-rules-explained"
                  onClick={(e) => handleLink(e, '/blog/email-syntax-rules-explained')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Email Syntax Rules
                </a>
              </li>
              <li>
                <a
                  href="/blog/why-smtp-verification-is-limited"
                  onClick={(e) => handleLink(e, '/blog/why-smtp-verification-is-limited')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Limits of SMTP Checks
                </a>
              </li>
              <li>
                <a
                  href="/blog/how-to-clean-an-email-list-properly"
                  onClick={(e) => handleLink(e, '/blog/how-to-clean-an-email-list-properly')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Cleaning an Email List
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-slate-900">Site</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLink(e, '/about')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact')}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onResetCookies}
                  className="hover:text-brand-700 hover:underline underline-offset-4 transition-colors cursor-pointer text-left"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Email Verification Tool. Local syntax and risk analysis only.</p>
          <p>
            <a href="/sitemap.xml" className="hover:text-slate-800 hover:underline underline-offset-2">
              Sitemap
            </a>
            <span className="mx-2" aria-hidden="true">·</span>
            <a href="/robots.txt" className="hover:text-slate-800 hover:underline underline-offset-2">
              Robots
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
