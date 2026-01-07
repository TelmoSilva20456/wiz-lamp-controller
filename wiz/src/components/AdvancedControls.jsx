import { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react'

const AdvancedControls = forwardRef(({ lampState, setLampState, disabled, lampIp }, ref) => {
  const [rhythmEnabled, setRhythmEnabled] = useState(false)
  const [animationType, setAnimationType] = useState('pulse')
  const [animationSpeed, setAnimationSpeed] = useState(100)
  const [isAnimating, setIsAnimating] = useState(false)
  const intervalRef = useRef(null)

  const warmWhite = { r: 255, g: 180, b: 100 }
  const coolWhite = { r: 180, g: 210, b: 255 }

  const toggleRhythm = async () => {
    const newState = !rhythmEnabled
    setRhythmEnabled(newState)
    try {
      // Rhythm sync usa sceneId 31 (Pulse scene) que sincroniza com música
      const response = await fetch('/api/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneId: newState ? 31 : null, ip: lampIp })
      })
      const data = await response.json()
      if (!data.success) {
        setRhythmEnabled(!newState)
      }
    } catch (error) {
      console.error('Failed to toggle rhythm:', error)
      setRhythmEnabled(!newState)
    }
  }

  const startAnimation = async () => {
    if (disabled) return
    setIsAnimating(true)
    
    // Usar cenas WiZ existentes para animações
    let sceneId = null
    if (animationType === 'pulse') {
      sceneId = 31 // Pulse scene
    } else if (animationType === 'rainbow') {
      sceneId = 17 // True Colors scene
    } else if (animationType === 'fade') {
      sceneId = 2 // Romance scene (tem fade suave)
    }

    if (sceneId) {
      try {
        await fetch('/api/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId, speed: animationSpeed, ip: lampIp })
        })
      } catch (error) {
        console.error('Failed to start animation:', error)
        setIsAnimating(false)
      }
    } else {
      // Fallback: animação manual com cores
      const colors = animationType === 'pulse' ? [warmWhite, coolWhite] : 
                     animationType === 'rainbow' ? [
                       { r: 255, g: 0, b: 0 },
                       { r: 255, g: 127, b: 0 },
                       { r: 255, g: 255, b: 0 },
                       { r: 0, g: 255, b: 0 },
                       { r: 0, g: 0, b: 255 },
                       { r: 75, g: 0, b: 130 },
                       { r: 148, g: 0, b: 211 }
                     ] : [warmWhite, coolWhite]

      let index = 0
      const sendColor = async (color) => {
        try {
          await fetch('/api/color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...color, ip: lampIp })
          })
          setLampState(prev => ({ ...prev, color }))
        } catch (error) {
          console.error('Failed to set color:', error)
        }
      }

      sendColor(colors[0])
      
      intervalRef.current = setInterval(() => {
        index = (index + 1) % colors.length
        sendColor(colors[index])
      }, animationSpeed)
    }
  }

  const stopAnimation = async () => {
    setIsAnimating(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    // Se estava a usar uma cena, voltar à cor atual
    try {
      await fetch('/api/color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          r: lampState.color.r, 
          g: lampState.color.g, 
          b: lampState.color.b, 
          ip: lampIp 
        })
      })
    } catch (error) {
      console.error('Failed to stop animation:', error)
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  useImperativeHandle(ref, () => ({
    stopAll: () => {
      stopAnimation()
      if (rhythmEnabled) {
        toggleRhythm()
      }
    }
  }))

  return (
    <div className={`advanced-controls ${disabled ? 'disabled' : ''}`}>
      <div className="control-card">
        <h3>🎵 Sincronização Rítmica</h3>
        <button 
          className={`rhythm-btn ${rhythmEnabled ? 'active' : ''}`}
          onClick={toggleRhythm}
          disabled={disabled}
        >
          <span className="rhythm-icon">{rhythmEnabled ? '🎵' : '🔇'}</span>
          {rhythmEnabled ? 'Sincronização Ativa' : 'Ativar Sincronização'}
        </button>
        <p className="control-hint">Sincroniza a luz com música/áudio</p>
      </div>

      <div className="control-card">
        <h3>✨ Animações Personalizadas</h3>
        <div className="animation-selector">
          <select
            value={animationType}
            onChange={(e) => setAnimationType(e.target.value)}
            disabled={disabled || isAnimating}
            className="animation-select"
          >
            <option value="pulse">Pulsação Quente/Frio</option>
            <option value="rainbow">Arco-íris</option>
            <option value="fade">Fade Suave</option>
          </select>
        </div>
        
        <div className="animation-speed">
          <label>Velocidade: {animationSpeed}ms</label>
          <input
            type="range"
            min="200"
            max="2000"
            step="100"
            value={animationSpeed}
            onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
            disabled={disabled || isAnimating}
            className="speed-range-advanced"
          />
        </div>

        <button
          className={`animation-btn ${isAnimating ? 'stop' : 'start'}`}
          onClick={isAnimating ? stopAnimation : startAnimation}
          disabled={disabled}
        >
          {isAnimating ? '⏸ Parar Animação' : '▶ Iniciar Animação'}
        </button>
      </div>

      <div className="control-card">
        <h3>⚡ Controlo Rápido</h3>
        <div className="quick-presets">
          <button
            className="quick-preset-btn"
            onClick={async () => {
              setLampState(prev => ({ ...prev, brightness: 100, temperature: 6500 }))
              try {
                await Promise.all([
                  fetch('/api/brightness', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ brightness: 100, ip: lampIp })
                  }),
                  fetch('/api/temperature', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ temperature: 6500, ip: lampIp })
                  })
                ])
              } catch (error) {
                console.error('Failed to set quick preset:', error)
              }
            }}
            disabled={disabled}
          >
            ☀️ Máximo
          </button>
          <button
            className="quick-preset-btn"
            onClick={async () => {
              setLampState(prev => ({ ...prev, brightness: 50, temperature: 4000 }))
              try {
                await Promise.all([
                  fetch('/api/brightness', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ brightness: 50, ip: lampIp })
                  }),
                  fetch('/api/temperature', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ temperature: 4000, ip: lampIp })
                  })
                ])
              } catch (error) {
                console.error('Failed to set quick preset:', error)
              }
            }}
            disabled={disabled}
          >
            💡 Médio
          </button>
          <button
            className="quick-preset-btn"
            onClick={async () => {
              setLampState(prev => ({ ...prev, brightness: 20, temperature: 2200 }))
              try {
                await Promise.all([
                  fetch('/api/brightness', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ brightness: 20, ip: lampIp })
                  }),
                  fetch('/api/temperature', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ temperature: 2200, ip: lampIp })
                  })
                ])
              } catch (error) {
                console.error('Failed to set quick preset:', error)
              }
            }}
            disabled={disabled}
          >
            🌙 Noturno
          </button>
        </div>
      </div>
    </div>
  )
})

AdvancedControls.displayName = 'AdvancedControls'

export default AdvancedControls

