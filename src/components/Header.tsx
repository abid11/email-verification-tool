import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string, mode?: 'single' | 'bulk') => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    mode?: 'single' | 'bulk'
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path, mode);
  };

  const navItems: Array<{ label: string; path: string; mode?: 'single' | 'bulk'; active: boolean }> = [
    { label: 'Checker', path: '/', mode: 'single', active: currentPath === '/' },
    { label: 'Blog', path: '/blog', active: currentPath.startsWith('/blog') },
    { label: 'About', path: '/about', active: currentPath === '/about' },
    { label: 'Privacy', path: '/privacy', active: currentPath === '/privacy' },
    { label: 'Contact', path: '/contact', active: currentPath === '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/', 'single')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-brand-700 transition-colors"
        >
          Email Verification Tool
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.path}
              onClick={(e) => handleLink(e, item.path, item.mode)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
                item.active
                  ? 'text-brand-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-current={item.active ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('/', 'bulk');
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Bulk Checker
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div id="mobile-navigation" className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleLink(e, item.path, item.mode)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
                aria-current={item.active ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('/', 'bulk');
              }}
              className="mt-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors cursor-pointer"
            >
              Open Bulk Checker
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
