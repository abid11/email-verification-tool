interface CookieBannerProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onNavigatePrivacy: () => void;
}

export function CookieBanner({
  visible,
  onAccept,
  onDecline,
  onNavigatePrivacy,
}: CookieBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and local storage preferences"
      className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-slate-200 shadow-lg"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700 leading-snug max-w-2xl">
          Syntax and risk checks run locally with zero tracking before consent; DNS MX queries send
          only the domain to <span className="font-mono">dns.google</span>. We use essential
          localStorage for your choice and recent-check history.{' '}
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePrivacy();
            }}
            className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
          >
            Privacy policy
          </a>
          .
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
