import { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react'

const EffectControls = forwardRef(({ disabled, lampIp, lampState, setLampState }, ref) => {
  const [activeEffect, setActiveEffect] = useState(null)
  const [speed, setSpeed] = useState(200) // ms
  const intervalRef = useRef(null)
  const stepRef = useRef(0)
  const directionRef = useRef(1)

  // Disco Flash Effect (baseado em light-disco.py)
  const startDiscoFlash = () => {
    if (disabled) return
    setActiveEffect('disco')
    let isOn = true
    
    const sendRandomColor = async () => {
      try {
        if (isOn) {
          // Turn on with random color
          const r = Math.floor(Math.random() * 255)
          const g = Math.floor(Math.random() * 255)
          const b = Math.floor(Math.random() * 255)
          
          await fetch('/api/power', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: true, ip: lampIp })
          })
          await fetch('/api/color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ r, g, b, ip: lampIp })
          })
          await fetch('/api/brightness', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brightness: 100, ip: lampIp })
          })
          setLampState(prev => ({ ...prev, isOn: true, color: { r, g, b }, brightness: 100 }))
          isOn = false
        } else {
          // Turn off
          await fetch('/api/power', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: false, ip: lampIp })
          })
          setLampState(prev => ({ ...prev, isOn: false }))
          isOn = true
        }
      } catch (error) {
        console.error('Disco flash error:', error)
      }
    }
    
    sendRandomColor()
    intervalRef.current = setInterval(sendRandomColor, speed)
  }

  // Pulse Temperature Effect (baseado em light-pulse-hc.py)
  // Varia entre cor quente e fria com fade suave
  const startPulseTemperature = () => {
    if (disabled) return
    setActiveEffect('temperature')
    
    // Ensure lamp is on
    fetch('/api/power', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: true, ip: lampIp })
    }).then(() => setLampState(prev => ({ ...prev, isOn: true })))
    
    // Cores quente e fria
    const warmColor = { r: 255, g: 180, b: 100 }  // Laranja quente
    const coolColor = { r: 180, g: 210, b: 255 }  // Azul frio
    
    const steps = 20  // Número de passos para fade suave
    let currentStep = 0
    directionRef.current = 1
    
    const pulseStep = async () => {
      try {
        // Calcular progresso (0 a 1)
        const progress = currentStep / steps
        
        // Interpolação linear entre cores quente e fria
        const r = Math.round(warmColor.r + (coolColor.r - warmColor.r) * progress)
        const g = Math.round(warmColor.g + (coolColor.g - warmColor.g) * progress)
        const b = Math.round(warmColor.b + (coolColor.b - warmColor.b) * progress)
        
        await fetch('/api/color', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ r, g, b, ip: lampIp })
        })
        setLampState(prev => ({ ...prev, color: { r, g, b } }))
        
        currentStep += directionRef.current
        
        if (currentStep >= steps) {
          directionRef.current = -1
          currentStep = steps
        } else if (currentStep <= 0) {
          directionRef.current = 1
          currentStep = 0
        }
      } catch (error) {
        console.error('Pulse temperature error:', error)
      }
    }
    
    pulseStep()
    intervalRef.current = setInterval(pulseStep, speed)
  }

  // Pulse Brightness Effect (baseado em light-pulse.py)
  const startPulseBrightness = () => {
    if (disabled) return
    setActiveEffect('brightness')
    
    // Ensure lamp is on
    fetch('/api/power', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: true, ip: lampIp })
    }).then(() => setLampState(prev => ({ ...prev, isOn: true })))
    
    let currentBrightness = 10
    directionRef.current = 1
    
    const pulseStep = async () => {
      try {
        await fetch('/api/brightness', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brightness: currentBrightness, ip: lampIp })
        })
        setLampState(prev => ({ ...prev, brightness: currentBrightness }))
        
        currentBrightness += directionRef.current * 10
        
        if (currentBrightness >= 100) {
          directionRef.current = -1
          currentBrightness = 100
        } else if (currentBrightness <= 10) {
          directionRef.current = 1
          currentBrightness = 10
        }
      } catch (error) {
        console.error('Pulse brightness error:', error)
      }
    }
    
    pulseStep()
    intervalRef.current = setInterval(pulseStep, speed)
  }

  const stopEffect = () => {
    setActiveEffect(null)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // Restart effect when speed changes
  useEffect(() => {
    if (activeEffect) {
      stopEffect()
      if (activeEffect === 'disco') startDiscoFlash()
      else if (activeEffect === 'temperature') startPulseTemperature()
      else if (activeEffect === 'brightness') startPulseBrightness()
    }
  }, [speed])

  useImperativeHandle(ref, () => ({
    stopAll: () => {
      stopEffect()
    }
  }))

  return (
    <div className={`effect-controls ${disabled ? 'disabled' : ''}`}>
      <div className="control-card">
        <h3>🎪 Efeitos Especiais</h3>
        
        <div className="speed-control-effect">
          <label>Velocidade: {speed}ms</label>
          <input
            type="range"
            min="50"
            max="500"
            step="50"
            value={speed}
            onChange={(e) => setSpeed(parseInt(e.target.value))}
            disabled={disabled || activeEffect}
            className="speed-range-effect"
          />
        </div>

        <div className="effects-grid">
          <button
            className={`effect-btn ${activeEffect === 'disco' ? 'active' : ''}`}
            onClick={activeEffect === 'disco' ? stopEffect : startDiscoFlash}
            disabled={disabled}
          >
            <span className="effect-icon">💃</span>
            <span className="effect-name">Disco Flash</span>
            {activeEffect === 'disco' && <span className="effect-status">●</span>}
          </button>

          <button
            className={`effect-btn ${activeEffect === 'temperature' ? 'active' : ''}`}
            onClick={activeEffect === 'temperature' ? stopEffect : startPulseTemperature}
            disabled={disabled}
          >
            <span className="effect-icon">🌡️</span>
            <span className="effect-name">Pulsação Temp</span>
            {activeEffect === 'temperature' && <span className="effect-status">●</span>}
          </button>

          <button
            className={`effect-btn ${activeEffect === 'brightness' ? 'active' : ''}`}
            onClick={activeEffect === 'brightness' ? stopEffect : startPulseBrightness}
            disabled={disabled}
          >
            <span className="effect-icon">💫</span>
            <span className="effect-name">Pulsação Brilho</span>
            {activeEffect === 'brightness' && <span className="effect-status">●</span>}
          </button>
        </div>

        {activeEffect && (
          <>
            <div className="effect-active-indicator">
              <span className="pulse-dot-effect" />
              <span>Efeito ativo: {
                activeEffect === 'disco' ? 'Disco Flash' :
                activeEffect === 'temperature' ? 'Pulsação Temperatura' :
                'Pulsação Brilho'
              }</span>
            </div>
            <button
              className="stop-all-btn"
              onClick={stopEffect}
            >
              <span className="stop-icon">⏹</span>
              Parar Todas as Animações
            </button>
          </>
        )}
      </div>
    </div>
  )
})

EffectControls.displayName = 'EffectControls'

export default EffectControls

