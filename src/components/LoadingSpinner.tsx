export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      <p className="mt-4 text-sm text-[var(--color-muted)]">Loading movies...</p>
    </div>
  );
}
