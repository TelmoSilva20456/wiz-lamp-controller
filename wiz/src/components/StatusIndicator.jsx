function StatusIndicator({ connected, loading, ip }) {
  return (
    <div className={`status-indicator ${connected ? 'connected' : 'disconnected'} ${loading ? 'loading' : ''}`}>
      <span className="status-dot-header">
        {loading && (
          <svg className="spinner" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className="status-info">
        <span className="status-label">{loading ? 'Connecting...' : connected ? 'Connected' : 'Disconnected'}</span>
        <span className="status-ip">{ip}</span>
      </span>
    </div>
  )
}

export default StatusIndicator

