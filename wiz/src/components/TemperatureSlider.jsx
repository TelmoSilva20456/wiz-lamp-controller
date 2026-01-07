import { useState, useCallback } from 'react'

function TemperatureSlider({ value, onChange, disabled }) {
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
  const progress = ((displayValue - 2200) / (6500 - 2200)) * 100

  // Get temperature label
  const getTemperatureLabel = (temp) => {
    if (temp < 3000) return 'Warm'
    if (temp < 4000) return 'Soft White'
    if (temp < 5000) return 'Neutral'
    if (temp < 6000) return 'Cool White'
    return 'Daylight'
  }

  return (
    <div className={`temperature-slider ${disabled ? 'disabled' : ''}`}>
      <div className="slider-container">
        <span className="temp-label warm">🔥</span>
        
        <div className="slider-track-container temperature">
          <input
            type="range"
            min="2200"
            max="6500"
            step="100"
            value={displayValue}
            onChange={handleChange}
            onMouseDown={handleStart}
            onTouchStart={handleStart}
            onMouseUp={handleChangeEnd}
            onTouchEnd={handleChangeEnd}
            disabled={disabled}
            className="slider-input temperature"
            style={{
              '--progress': `${progress}%`
            }}
          />
        </div>
        
        <span className="temp-label cool">❄️</span>
      </div>
      
      <div className="slider-info">
        <span className="slider-value">{displayValue}K</span>
        <span className="temp-name">{getTemperatureLabel(displayValue)}</span>
      </div>
    </div>
  )
}

export default TemperatureSlider

