interface HeaderProps {
  onLogoClick: () => void;
  onSearchClick?: () => void;
  onRecommendedClick?: () => void;
}

export function Header({ onLogoClick, onSearchClick, onRecommendedClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2 transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent)] text-lg font-bold text-white shadow-lg shadow-red-900/30">
            C
          </span>
          <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white">
            CineFind
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onSearchClick}
            className="rounded-lg px-3 py-2 text-sm text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-white"
          >
            Search
          </button>
          <button
            type="button"
            onClick={onRecommendedClick}
            className="rounded-lg px-3 py-2 text-sm text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-white"
          >
            Recommended
          </button>
        </nav>
      </div>
    </header>
  );
}
