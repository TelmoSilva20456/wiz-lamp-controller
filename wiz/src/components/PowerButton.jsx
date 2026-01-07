function PowerButton({ isOn, onClick, disabled }) {
  return (
    <button 
      className={`power-button ${isOn ? 'on' : 'off'} ${disabled ? 'disabled' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={isOn ? 'Turn off' : 'Turn on'}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M12 2v10" strokeLinecap="round" />
        <path d="M18.4 6.6a9 9 0 1 1-12.8 0" strokeLinecap="round" />
      </svg>
    </button>
  )
}

export default PowerButton

