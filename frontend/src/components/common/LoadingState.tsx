export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="text-center text-muted py-5" role="status">
      <div className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      {label}
    </div>
  )
}
