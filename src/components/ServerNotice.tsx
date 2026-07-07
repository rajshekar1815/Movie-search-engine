interface ServerNoticeProps {
  error?: string | null;
}

export function ServerNotice({ error }: ServerNoticeProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
        <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2" />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-red-200">Server not connected</h2>
      <p className="mt-2 text-sm text-red-200/80">
        Start the backend server to load and search movies.
      </p>
      {error && (
        <p className="mt-3 text-sm text-red-300">{error}</p>
      )}
      <pre className="mt-4 overflow-x-auto rounded-lg bg-black/40 p-4 text-left text-sm text-red-100">
        npm run dev
      </pre>
      <p className="mt-4 text-sm text-red-200/70">
        This runs both the API server (port 3001) and the website together.
      </p>
    </div>
  );
}
