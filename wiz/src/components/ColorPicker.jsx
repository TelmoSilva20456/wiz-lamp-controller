import { useState, useCallback, useRef } from 'react'

const presetColors = [
  { r: 255, g: 255, b: 255, name: 'White' },
  { r: 255, g: 147, b: 41, name: 'Warm' },
  { r: 255, g: 0, b: 0, name: 'Red' },
  { r: 255, g: 100, b: 0, name: 'Orange' },
  { r: 255, g: 255, b: 0, name: 'Yellow' },
  { r: 0, g: 255, b: 0, name: 'Green' },
  { r: 0, g: 255, b: 255, name: 'Cyan' },
  { r: 0, g: 100, b: 255, name: 'Blue' },
  { r: 138, g: 43, b: 226, name: 'Purple' },
  { r: 255, g: 20, b: 147, name: 'Pink' },
]

function ColorPicker({ color, onChange, disabled }) {
  const [showCustom, setShowCustom] = useState(false)
  const debounceRef = useRef(null)

  const handlePresetClick = useCallback((preset) => {
    if (disabled) return
    onChange({ r: preset.r, g: preset.g, b: preset.b })
  }, [onChange, disabled])

  const handleCustomChange = useCallback((e) => {
    if (disabled) return
    const hex = e.target.value
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    
    // Debounce the API call
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      onChange({ r, g, b })
    }, 100)
  }, [onChange, disabled])

  const currentHex = `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`

  return (
    <div className={`color-picker ${disabled ? 'disabled' : ''}`}>
      <div className="color-presets">
        {presetColors.map((preset, index) => (
          <button
            key={index}
            className={`color-preset ${color.r === preset.r && color.g === preset.g && color.b === preset.b ? 'active' : ''}`}
            style={{ backgroundColor: `rgb(${preset.r}, ${preset.g}, ${preset.b})` }}
            onClick={() => handlePresetClick(preset)}
            disabled={disabled}
            title={preset.name}
            aria-label={preset.name}
          />
        ))}
      </div>
      
      <div className="custom-color">
        <button 
          className={`custom-toggle ${showCustom ? 'active' : ''}`}
          onClick={() => setShowCustom(!showCustom)}
          disabled={disabled}
        >
          <span className="current-color" style={{ backgroundColor: currentHex }} />
          <span>Custom</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points={showCustom ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
          </svg>
        </button>
        
        {showCustom && (
          <div className="custom-picker">
            <input
              type="color"
              value={currentHex}
              onChange={handleCustomChange}
              disabled={disabled}
              className="color-input"
            />
            <span className="hex-value">{currentHex.toUpperCase()}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default ColorPicker

