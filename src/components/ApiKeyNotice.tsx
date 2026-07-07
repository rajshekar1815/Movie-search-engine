export function ApiKeyNotice() {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20">
        <svg className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-amber-200">API key required</h2>
      <p className="mt-2 text-sm text-amber-200/80">
        To use CineFind, add your free TMDB API key to a <code className="rounded bg-black/30 px-1.5 py-0.5 text-amber-100">.env</code> file:
      </p>
      <pre className="mt-4 overflow-x-auto rounded-lg bg-black/40 p-4 text-left text-sm text-amber-100">
        VITE_TMDB_API_KEY=your_api_key_here
      </pre>
      <p className="mt-4 text-sm text-amber-200/70">
        Get a free key at{' '}
        <a
          href="https://www.themoviedb.org/settings/api"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-amber-300 underline hover:text-amber-200"
        >
          themoviedb.org/settings/api
        </a>
        , then restart the dev server.
      </p>
    </div>
  );
}
