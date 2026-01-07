import { useMemo } from 'react'

function LampVisualization({ isOn, color, brightness }) {
  const glowColor = useMemo(() => {
    if (!isOn) return 'transparent'
    const intensity = brightness / 100
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${intensity})`
  }, [isOn, color, brightness])

  const bulbColor = useMemo(() => {
    if (!isOn) return '#2a2a30'
    return `rgb(${color.r}, ${color.g}, ${color.b})`
  }, [isOn, color])

  return (
    <div className="lamp-visualization">
      <div 
        className="lamp-glow"
        style={{
          background: isOn 
            ? `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`
            : 'none',
          opacity: isOn ? brightness / 100 : 0
        }}
      />
      <svg 
        className="lamp-svg"
        viewBox="0 0 200 280" 
        fill="none"
      >
        {/* Light rays when on */}
        {isOn && (
          <g className="light-rays" style={{ opacity: brightness / 100 * 0.6 }}>
            {[...Array(8)].map((_, i) => (
              <line
                key={i}
                x1="100"
                y1="80"
                x2={100 + Math.cos((i * Math.PI) / 4) * 90}
                y2={80 + Math.sin((i * Math.PI) / 4) * 90}
                stroke={bulbColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="4 8"
                className="ray"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </g>
        )}
        
        {/* Bulb */}
        <ellipse
          cx="100"
          cy="90"
          rx="50"
          ry="55"
          fill={bulbColor}
          className={`bulb ${isOn ? 'on' : 'off'}`}
          style={{
            filter: isOn ? `drop-shadow(0 0 ${20 + brightness / 5}px ${bulbColor})` : 'none'
          }}
        />
        
        {/* Bulb highlight */}
        <ellipse
          cx="80"
          cy="70"
          rx="15"
          ry="20"
          fill="rgba(255,255,255,0.2)"
          className="bulb-highlight"
        />
        
        {/* Bulb base connection */}
        <path
          d="M70 140 Q70 155 80 160 L120 160 Q130 155 130 140"
          fill="#3a3a42"
          stroke="#4a4a52"
          strokeWidth="2"
        />
        
        {/* Screw base */}
        <rect x="75" y="160" width="50" height="12" fill="#4a4a52" rx="2" />
        <rect x="78" y="172" width="44" height="10" fill="#3a3a42" rx="2" />
        <rect x="81" y="182" width="38" height="10" fill="#4a4a52" rx="2" />
        <rect x="84" y="192" width="32" height="8" fill="#3a3a42" rx="2" />
        
        {/* Base contact */}
        <ellipse cx="100" cy="205" rx="12" ry="5" fill="#2a2a30" />
      </svg>
      
      <div className="lamp-status">
        <span className={`status-dot ${isOn ? 'on' : 'off'}`} />
        <span className="status-text">{isOn ? 'ON' : 'OFF'}</span>
      </div>
    </div>
  )
}

export default LampVisualization

