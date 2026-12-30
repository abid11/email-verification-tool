import { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  type BlogPost,
} from '../data/blogPosts';

interface BlogIndexPageProps {
  onNavigate: (path: string) => void;
}

export function BlogIndexPage({ onNavigate }: BlogIndexPageProps) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (q) {
        return (
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
          Email Hygiene &amp; Syntax Guides
        </h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          Ten plain-English articles covering email formatting standards, disposable domains,
          role-based addresses, typo matching, and the honest limits of verification.
        </p>
      </div>

      {/* Interactive filter & search bar */}
      <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter articles by topic">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides…"
            aria-label="Search blog articles"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="py-16 text-center text-sm text-slate-500">
          No articles match your filter. Try clearing the search box.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col"
            >
              <p className="text-xs text-slate-500">
                {post.category}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {post.publishedAt}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {post.readTime}
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 leading-snug">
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
              </h2>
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
                Read full article
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

interface BlogArticlePageProps {
  post: BlogPost;
  onNavigate: (path: string, mode?: 'single' | 'bulk') => void;
}

export function BlogArticlePage({ post, onNavigate }: BlogArticlePageProps) {
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <a
        href="/blog"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/blog');
        }}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline underline-offset-4 mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to all guides
      </a>

      <article>
        <header className="pb-6 border-b border-slate-200">
          <p className="text-xs sm:text-sm text-slate-500">
            {post.category}
            <span className="mx-2" aria-hidden="true">·</span>
            {post.publishedAt}
            <span className="mx-2" aria-hidden="true">·</span>
            {post.readTime}
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.18] text-balance">
            {post.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            {post.excerpt}
          </p>
        </header>

        <div className="article-prose mt-8">
          {post.sections.map((section, idx) => (
            <section key={idx}>
              {section.heading && <h2>{section.heading}</h2>}
              {section.paragraphs?.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
              {section.list && (
                <ul>
                  {section.list.map((item, lIdx) => (
                    <li key={lIdx}>{item}</li>
                  ))}
                </ul>
              )}
              {section.orderedList && (
                <ol>
                  {section.orderedList.map((item, oIdx) => (
                    <li key={oIdx}>{item}</li>
                  ))}
                </ol>
              )}
              {section.afterParagraphs?.map((p, apIdx) => (
                <p key={apIdx}>{p}</p>
              ))}
              {section.callout && <blockquote>{section.callout}</blockquote>}
            </section>
          ))}
        </div>

        {/* Inline tool CTA */}
        <div className="mt-12 p-6 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Try the syntax, risk &amp; DNS MX checker
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Test one address or clean a spreadsheet. Only the domain is queried via dns.google for MX records; full email addresses stay in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/', 'single')}
              className="px-4 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Open Checker
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', 'bulk')}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Bulk Mode
            </button>
          </div>
        </div>
      </article>

      {/* Related guides */}
      <section className="mt-14 pt-10 border-t border-slate-200" aria-labelledby="related-heading">
        <h2 id="related-heading" className="font-display text-lg font-bold text-slate-900 mb-5">
          More guides to explore
        </h2>
        <div className="space-y-4">
          {related.map((item) => (
            <div key={item.slug} className="pb-4 border-b border-slate-100">
              <p className="text-xs text-slate-500">
                {item.category}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {item.readTime}
              </p>
              <a
                href={`/blog/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${item.slug}`);
                }}
                className="mt-1 block font-display text-base font-semibold text-slate-900 hover:text-brand-700 transition-colors"
              >
                {item.title}
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
