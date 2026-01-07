import { useState, useRef, useEffect } from 'react'

function PulseSlider({ disabled, lampIp }) {
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef(null)
  const isWarmRef = useRef(true)

  const warmWhite = { r: 255, g: 180, b: 100 }  // Cor quente
  const coolWhite = { r: 180, g: 210, b: 255 }  // Cor fria

  const sendColor = async (color) => {
    try {
      await fetch('/api/color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ r: color.r, g: color.g, b: color.b, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to set color:', error)
    }
  }

  const togglePulse = () => {
    if (isRunning) {
      // Parar
      setIsRunning(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    } else {
      // Iniciar
      if (disabled) return
      setIsRunning(true)
      isWarmRef.current = true
      sendColor(warmWhite)

      intervalRef.current = setInterval(() => {
        isWarmRef.current = !isWarmRef.current
        sendColor(isWarmRef.current ? warmWhite : coolWhite)
      }, 2000) // 2 segundos - lento
    }
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  return (
    <div className={`pulse-simple ${disabled ? 'disabled' : ''}`}>
      <button 
        className={`pulse-auto-btn ${isRunning ? 'active' : ''}`}
        onClick={togglePulse}
        disabled={disabled}
      >
        <span className="pulse-icon">{isRunning ? '⏸' : '▶'}</span>
        <span className="pulse-text">
          {isRunning ? 'Parar Pulsação' : 'Pulsar Quente/Frio'}
        </span>
        {isRunning && <span className="pulse-dot-btn" />}
      </button>
    </div>
  )
}

export default PulseSlider
