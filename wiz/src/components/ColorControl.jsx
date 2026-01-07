import { useState, useCallback } from 'react'

const presetColors = [
  { r: 255, g: 255, b: 255, name: 'Branco' },
  { r: 255, g: 200, b: 150, name: 'Quente' },
  { r: 200, g: 220, b: 255, name: 'Frio' },
  { r: 255, g: 0, b: 0, name: 'Vermelho' },
  { r: 255, g: 100, b: 0, name: 'Laranja' },
  { r: 255, g: 255, b: 0, name: 'Amarelo' },
  { r: 0, g: 255, b: 0, name: 'Verde' },
  { r: 0, g: 255, b: 255, name: 'Ciano' },
  { r: 0, g: 100, b: 255, name: 'Azul' },
  { r: 138, g: 43, b: 226, name: 'Roxo' },
  { r: 255, g: 20, b: 147, name: 'Rosa' },
  { r: 255, g: 165, b: 0, name: 'Dourado' },
]

function ColorControl({ color, onChange, disabled }) {
  const [showCustom, setShowCustom] = useState(false)
  const [customColor, setCustomColor] = useState('#ffffff')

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
    onChange({ r, g, b })
  }, [onChange, disabled])

  const currentHex = `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`

  return (
    <div className={`color-control ${disabled ? 'disabled' : ''}`}>
      <div className="color-presets-grid">
        {presetColors.map((preset, index) => (
          <button
            key={index}
            className={`color-preset-btn ${color.r === preset.r && color.g === preset.g && color.b === preset.b ? 'active' : ''}`}
            style={{ backgroundColor: `rgb(${preset.r}, ${preset.g}, ${preset.b})` }}
            onClick={() => handlePresetClick(preset)}
            disabled={disabled}
            title={preset.name}
          >
            <span className="preset-name">{preset.name}</span>
          </button>
        ))}
      </div>

      <div className="custom-color-section">
        <button 
          className={`custom-toggle ${showCustom ? 'active' : ''}`}
          onClick={() => setShowCustom(!showCustom)}
          disabled={disabled}
        >
          <span className="current-color-preview" style={{ backgroundColor: currentHex }} />
          <span>Cor Personalizada</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points={showCustom ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
          </svg>
        </button>
        
        {showCustom && (
          <div className="custom-picker-panel">
            <input
              type="color"
              value={currentHex}
              onChange={handleCustomChange}
              disabled={disabled}
              className="color-picker-input"
            />
            <div className="rgb-inputs">
              <div className="rgb-input-group">
                <label>R</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={color.r}
                  onChange={(e) => onChange({ ...color, r: parseInt(e.target.value) || 0 })}
                  disabled={disabled}
                />
              </div>
              <div className="rgb-input-group">
                <label>G</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={color.g}
                  onChange={(e) => onChange({ ...color, g: parseInt(e.target.value) || 0 })}
                  disabled={disabled}
                />
              </div>
              <div className="rgb-input-group">
                <label>B</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={color.b}
                  onChange={(e) => onChange({ ...color, b: parseInt(e.target.value) || 0 })}
                  disabled={disabled}
                />
              </div>
            </div>
            <div className="hex-display">{currentHex.toUpperCase()}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ColorControl

