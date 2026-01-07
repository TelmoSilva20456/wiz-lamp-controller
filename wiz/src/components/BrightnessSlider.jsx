import { useState, useCallback } from 'react'

function BrightnessSlider({ value, onChange, disabled }) {
  const [localValue, setLocalValue] = useState(value)
  const [isDragging, setIsDragging] = useState(false)

  const handleChange = useCallback((e) => {
    const newValue = parseInt(e.target.value)
    setLocalValue(newValue)
  }, [])

  const handleChangeEnd = useCallback(() => {
    setIsDragging(false)
    if (localValue !== value) {
      onChange(localValue)
    }
  }, [localValue, value, onChange])

  const handleStart = useCallback(() => {
    setIsDragging(true)
  }, [])

  const displayValue = isDragging ? localValue : value

  return (
    <div className={`brightness-slider ${disabled ? 'disabled' : ''}`}>
      <div className="slider-container">
        <svg className="slider-icon dim" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="4" />
        </svg>
        
        <div className="slider-track-container">
          <input
            type="range"
            min="10"
            max="100"
            value={displayValue}
            onChange={handleChange}
            onMouseDown={handleStart}
            onTouchStart={handleStart}
            onMouseUp={handleChangeEnd}
            onTouchEnd={handleChangeEnd}
            disabled={disabled}
            className="slider-input"
            style={{
              '--progress': `${((displayValue - 10) / 90) * 100}%`
            }}
          />
        </div>
        
        <svg className="slider-icon bright" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="20" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="1" y1="12" x2="4" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      
      <div className="slider-value">{displayValue}%</div>
    </div>
  )
}

export default BrightnessSlider

