import { useEffect, useState } from 'react';
import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { BlogArticlePage, BlogIndexPage } from './components/BlogPages';
import { AboutPage, ContactPage, PrivacyPage } from './components/InfoPages';
import { getBlogPostBySlug } from './data/blogPosts';

const COOKIE_KEY = 'evt_cookie_consent_v1';
const BASE_CANONICAL = 'https://email-verification-tool-phi.vercel.app';

function normalizePath(rawPath: string): string {
  const clean = rawPath.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

function setMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export default function App() {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [checkerMode, setCheckerMode] = useState<'single' | 'bulk'>(() =>
    window.location.hash === '#bulk' ? 'bulk' : 'single'
  );
  const [cookieConsent, setCookieConsent] = useState<string | null>(() => {
    try {
      return localStorage.getItem(COOKIE_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
      if (window.location.hash === '#bulk') {
        setCheckerMode('bulk');
      } else {
        setCheckerMode('single');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync page title, meta description, Open Graph, and canonical URL per route
  useEffect(() => {
    let title = 'Email Verification Tool — Check Email Syntax, Risk & DNS MX Free';
    let description =
      'Check email syntax, disposable domains, typos, risk scores, and live DNS MX records via dns.google (domain only). No SMTP handshake; mailbox existence is not guaranteed.';
    const canonical = `${BASE_CANONICAL}${path === '/' ? '/' : path}`;

    if (path === '/blog') {
      title = 'Email Hygiene Blog & Syntax Guides — Email Verification Tool';
      description =
        'Read ten practical British-English guides on email syntax rules, disposable domains, role-based addresses, typos, and honest bounce reduction.';
    } else if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      const post = getBlogPostBySlug(slug);
      if (post) {
        title = `${post.title} — Email Verification Tool`;
        description = post.excerpt;
      } else {
        title = 'Article Not Found — Email Verification Tool';
      }
    } else if (path === '/about') {
      title = 'About — Email Verification Tool';
      description =
        'Learn how our syntax, risk, and live DNS MX checker works via dns.google (domain only), why honesty comes first, and why no SMTP handshake is performed.';
    } else if (path === '/privacy') {
      title = 'Privacy Policy — Email Verification Tool';
      description =
        'Syntax and risk run locally; only the domain (never the full email address) is sent to dns.google for MX checks. Read how localStorage and privacy are handled.';
    } else if (path === '/contact') {
      title = 'Contact — Email Verification Tool';
      description =
        'Send feedback, syntax edge cases, or disposable domain suggestions directly via your email client.';
    }

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setCanonical(canonical);
  }, [path]);

  const handleNavigate = (nextPath: string, mode?: 'single' | 'bulk') => {
    const clean = normalizePath(nextPath);
    const hash = clean === '/' && mode === 'bulk' ? '#bulk' : '';
    const fullUrl = `${clean}${hash}`;

    if (mode) {
      setCheckerMode(mode);
    }

    if (window.location.pathname !== clean || window.location.hash !== hash) {
      window.history.pushState({}, '', fullUrl);
    }
    setPath(clean);

    if (clean === '/' && mode === 'bulk') {
      window.setTimeout(() => {
        document.getElementById('checker')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleModeChange = (mode: 'single' | 'bulk') => {
    setCheckerMode(mode);
    const hash = mode === 'bulk' ? '#bulk' : '';
    if (window.location.hash !== hash) {
      window.history.replaceState({}, '', `/${hash}`);
    }
  };

  const handleCookieChoice = (choice: 'accepted' | 'declined') => {
    setCookieConsent(choice);
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetCookies = () => {
    setCookieConsent(null);
    try {
      localStorage.removeItem(COOKIE_KEY);
    } catch {
      // Ignore
    }
  };

  const renderPage = () => {
    if (path === '/') {
      return (
        <HomePage
          mode={checkerMode}
          onModeChange={handleModeChange}
          onNavigate={(p) => handleNavigate(p)}
        />
      );
    }

    if (path === '/blog') {
      return <BlogIndexPage onNavigate={(p) => handleNavigate(p)} />;
    }

    if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      const post = getBlogPostBySlug(slug);
      if (post) {
        return <BlogArticlePage post={post} onNavigate={handleNavigate} />;
      }
    }

    if (path === '/about') {
      return <AboutPage onNavigate={handleNavigate} />;
    }

    if (path === '/privacy') {
      return <PrivacyPage />;
    }

    if (path === '/contact') {
      return <ContactPage />;
    }

    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-20 text-center">
        <p className="font-mono text-sm text-brand-700 font-semibold">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-3 text-sm text-slate-600">
          We could not find that page. Return to the email checker or browse the guides.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('/', 'single')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors cursor-pointer"
          >
            Go to Checker
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('/blog')}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            Browse Blog
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-700 focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      <Header currentPath={path} onNavigate={handleNavigate} />

      <main id="main-content" className={`flex-1 ${cookieConsent === null ? 'pb-20 sm:pb-16' : ''}`}>
        {renderPage()}
      </main>

      <Footer onNavigate={handleNavigate} onResetCookies={handleResetCookies} />

      <CookieBanner
        visible={cookieConsent === null}
        onAccept={() => handleCookieChoice('accepted')}
        onDecline={() => handleCookieChoice('declined')}
        onNavigatePrivacy={() => handleNavigate('/privacy')}
      />
    </div>
  );
}
