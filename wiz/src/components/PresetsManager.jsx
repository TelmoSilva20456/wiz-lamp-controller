import { useState, useEffect } from 'react'

function PresetsManager({ lampState, disabled, lampIp }) {
  const [presets, setPresets] = useState([])
  const [presetName, setPresetName] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('wiz-presets')
    if (saved) {
      setPresets(JSON.parse(saved))
    }
  }, [])

  const savePreset = async () => {
    if (!presetName.trim()) return
    
    const preset = {
      id: Date.now(),
      name: presetName,
      state: {
        isOn: lampState.isOn,
        brightness: lampState.brightness,
        temperature: lampState.temperature,
        color: lampState.color,
        scene: lampState.scene,
        speed: lampState.speed
      },
      createdAt: new Date().toISOString()
    }

    const newPresets = [...presets, preset]
    setPresets(newPresets)
    localStorage.setItem('wiz-presets', JSON.stringify(newPresets))
    setPresetName('')
  }

  const applyPreset = async (preset) => {
    try {
      // Aplicar cada parâmetro individualmente para garantir compatibilidade
      if (preset.state.isOn !== undefined) {
        await fetch('/api/power', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: preset.state.isOn, ip: lampIp })
        })
      }

      if (preset.state.scene) {
        await fetch('/api/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            sceneId: preset.state.scene, 
            speed: preset.state.speed || 100,
            ip: lampIp 
          })
        })
      } else {
        // Se não for cena, aplicar cor e outros parâmetros
        if (preset.state.brightness !== undefined) {
          await fetch('/api/brightness', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brightness: preset.state.brightness, ip: lampIp })
          })
        }

        if (preset.state.temperature !== undefined) {
          await fetch('/api/temperature', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ temperature: preset.state.temperature, ip: lampIp })
          })
        }

        if (preset.state.color) {
          await fetch('/api/color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...preset.state.color, ip: lampIp })
          })
        }
      }
    } catch (error) {
      console.error('Failed to apply preset:', error)
    }
  }

  const deletePreset = (id) => {
    const newPresets = presets.filter(p => p.id !== id)
    setPresets(newPresets)
    localStorage.setItem('wiz-presets', JSON.stringify(newPresets))
  }

  return (
    <div className={`presets-manager ${disabled ? 'disabled' : ''}`}>
      <div className="control-card">
        <h3>💾 Guardar Preset</h3>
        <div className="save-preset-form">
          <input
            type="text"
            placeholder="Nome do preset..."
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className="preset-name-input"
            disabled={disabled}
          />
          <button
            className="save-preset-btn"
            onClick={savePreset}
            disabled={disabled || !presetName.trim()}
          >
            Guardar
          </button>
        </div>
      </div>

      <div className="control-card">
        <h3>📋 Meus Presets ({presets.length})</h3>
        {presets.length === 0 ? (
          <p className="no-presets">Nenhum preset guardado ainda</p>
        ) : (
          <div className="presets-list">
            {presets.map(preset => (
              <div key={preset.id} className="preset-item">
                <div className="preset-info">
                  <span className="preset-name">{preset.name}</span>
                  <span className="preset-date">
                    {new Date(preset.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="preset-actions">
                  <button
                    className="apply-preset-btn"
                    onClick={() => applyPreset(preset)}
                    disabled={disabled}
                  >
                    ▶ Aplicar
                  </button>
                  <button
                    className="delete-preset-btn"
                    onClick={() => deletePreset(preset.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PresetsManager

