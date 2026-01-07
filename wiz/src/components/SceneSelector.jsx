import { useState } from 'react'

// Scene templates with vibe-based lighting configurations
const sceneTemplates = {
  1: { brightness: 70, temperature: 5000, color: { r: 100, g: 180, b: 255 } }, // Ocean - azul oceano
  2: { brightness: 40, temperature: 2700, color: { r: 255, g: 180, b: 200 } }, // Romance - rosa suave quente
  3: { brightness: 80, temperature: 3000, color: { r: 255, g: 150, b: 80 } }, // Sunset - laranja dourado
  4: { brightness: 100, temperature: 4000, color: { r: 255, g: 50, b: 150 } }, // Party - rosa vibrante
  5: { brightness: 50, temperature: 2200, color: { r: 255, g: 120, b: 60 } }, // Fireplace - laranja quente
  6: { brightness: 45, temperature: 2500, color: { r: 255, g: 200, b: 150 } }, // Cozy - bege quente
  7: { brightness: 60, temperature: 3500, color: { r: 80, g: 150, b: 80 } }, // Forest - verde natureza
  8: { brightness: 75, temperature: 4500, color: { r: 255, g: 200, b: 220 } }, // Pastel - rosa pastel
  9: { brightness: 90, temperature: 5500, color: { r: 255, g: 240, b: 200 } }, // Wake Up - amarelo claro
  10: { brightness: 20, temperature: 2200, color: { r: 255, g: 180, b: 120 } }, // Bedtime - laranja suave
  11: { brightness: 80, temperature: 2700, color: { r: 255, g: 240, b: 200 } }, // Warm White
  12: { brightness: 100, temperature: 6500, color: { r: 255, g: 255, b: 255 } }, // Daylight
  13: { brightness: 85, temperature: 6500, color: { r: 200, g: 220, b: 255 } }, // Cool White
  14: { brightness: 15, temperature: 2400, color: { r: 255, g: 200, b: 150 } }, // Night Light
  15: { brightness: 95, temperature: 5000, color: { r: 255, g: 255, b: 240 } }, // Focus - branco neutro
  16: { brightness: 35, temperature: 2800, color: { r: 200, g: 220, b: 255 } }, // Relax - azul suave
  17: { brightness: 100, temperature: 4000, color: { r: 255, g: 100, b: 100 } }, // True Colors - vermelho vibrante
  18: { brightness: 30, temperature: 3000, color: { r: 100, g: 100, b: 150 } }, // TV Time - azul escuro
  19: { brightness: 70, temperature: 4500, color: { r: 150, g: 255, b: 150 } }, // Plant Growth - verde claro
  20: { brightness: 80, temperature: 4000, color: { r: 255, g: 200, b: 220 } }, // Spring - rosa claro
  21: { brightness: 100, temperature: 5500, color: { r: 255, g: 220, b: 100 } }, // Summer - amarelo sol
  22: { brightness: 60, temperature: 3200, color: { r: 255, g: 150, b: 80 } }, // Fall - laranja outono
  23: { brightness: 50, temperature: 5000, color: { r: 50, g: 150, b: 255 } }, // Deep Dive - azul profundo
  24: { brightness: 70, temperature: 4000, color: { r: 100, g: 200, b: 100 } }, // Jungle - verde selva
  25: { brightness: 75, temperature: 4500, color: { r: 150, g: 255, b: 150 } }, // Mojito - verde menta
  26: { brightness: 100, temperature: 4000, color: { r: 255, g: 0, b: 255 } }, // Club - magenta
  27: { brightness: 60, temperature: 3000, color: { r: 255, g: 50, b: 50 } }, // Christmas - vermelho natal
  28: { brightness: 40, temperature: 2500, color: { r: 255, g: 150, b: 0 } }, // Halloween - laranja escuro
  29: { brightness: 25, temperature: 2000, color: { r: 255, g: 150, b: 80 } }, // Candlelight - laranja vela
  30: { brightness: 85, temperature: 3000, color: { r: 255, g: 230, b: 150 } }, // Golden White
  31: { brightness: 80, temperature: 4000, color: { r: 255, g: 100, b: 100 } }, // Pulse - vermelho
  32: { brightness: 60, temperature: 3500, color: { r: 200, g: 150, b: 100 } }, // Steampunk - bronze
}

const scenes = [
  { id: 1, name: 'Ocean', icon: '🌊', category: 'Nature' },
  { id: 2, name: 'Romance', icon: '💕', category: 'Mood' },
  { id: 3, name: 'Sunset', icon: '🌅', category: 'Nature' },
  { id: 4, name: 'Party', icon: '🎉', category: 'Fun' },
  { id: 5, name: 'Fireplace', icon: '🔥', category: 'Mood' },
  { id: 6, name: 'Cozy', icon: '☕', category: 'Mood' },
  { id: 7, name: 'Forest', icon: '🌲', category: 'Nature' },
  { id: 8, name: 'Pastel', icon: '🎨', category: 'Color' },
  { id: 9, name: 'Wake Up', icon: '🌤️', category: 'Daily' },
  { id: 10, name: 'Bedtime', icon: '🌙', category: 'Daily' },
  { id: 11, name: 'Warm White', icon: '💡', category: 'White' },
  { id: 12, name: 'Daylight', icon: '☀️', category: 'White' },
  { id: 13, name: 'Cool White', icon: '💎', category: 'White' },
  { id: 14, name: 'Night Light', icon: '🌟', category: 'Daily' },
  { id: 15, name: 'Focus', icon: '🎯', category: 'Productivity' },
  { id: 16, name: 'Relax', icon: '🧘', category: 'Mood' },
  { id: 17, name: 'True Colors', icon: '🌈', category: 'Color' },
  { id: 18, name: 'TV Time', icon: '📺', category: 'Entertainment' },
  { id: 19, name: 'Plant Growth', icon: '🌱', category: 'Nature' },
  { id: 20, name: 'Spring', icon: '🌸', category: 'Season' },
  { id: 21, name: 'Summer', icon: '🌻', category: 'Season' },
  { id: 22, name: 'Fall', icon: '🍂', category: 'Season' },
  { id: 23, name: 'Deep Dive', icon: '🐠', category: 'Nature' },
  { id: 24, name: 'Jungle', icon: '🦜', category: 'Nature' },
  { id: 25, name: 'Mojito', icon: '🍹', category: 'Fun' },
  { id: 26, name: 'Club', icon: '🕺', category: 'Fun' },
  { id: 27, name: 'Christmas', icon: '🎄', category: 'Holiday' },
  { id: 28, name: 'Halloween', icon: '🎃', category: 'Holiday' },
  { id: 29, name: 'Candlelight', icon: '🕯️', category: 'Mood' },
  { id: 30, name: 'Golden White', icon: '✨', category: 'White' },
  { id: 31, name: 'Pulse', icon: '💓', category: 'Effect' },
  { id: 32, name: 'Steampunk', icon: '⚙️', category: 'Color' },
]

const categories = ['All', 'Nature', 'Mood', 'Fun', 'Color', 'Daily', 'White', 'Productivity', 'Entertainment', 'Season', 'Holiday', 'Effect']

function SceneSelector({ selectedScene, onSelect, disabled, lampIp, onStateUpdate }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [speed, setSpeed] = useState(100)

  const filteredScenes = selectedCategory === 'All' 
    ? scenes 
    : scenes.filter(s => s.category === selectedCategory)

  const handleSceneSelect = async (sceneId) => {
    const template = sceneTemplates[sceneId]
    
    if (template) {
      try {
        // Apply template: brightness, temperature, and color
        await Promise.all([
          fetch('/api/power', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: true, ip: lampIp })
          }),
          fetch('/api/brightness', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brightness: template.brightness, ip: lampIp })
          }),
          fetch('/api/temperature', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ temperature: template.temperature, ip: lampIp })
          }),
          fetch('/api/color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...template.color, ip: lampIp })
          })
        ])
        
        // Also set the scene ID for WiZ compatibility
        await fetch('/api/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId, speed, ip: lampIp })
        })
        
        // Update parent state
        if (onStateUpdate) {
          onStateUpdate({
            isOn: true,
            brightness: template.brightness,
            temperature: template.temperature,
            color: template.color,
            scene: sceneId
          })
        }
      } catch (error) {
        console.error('Failed to apply scene template:', error)
      }
    }
    
    // Call the original onSelect callback
    onSelect(sceneId, speed)
  }

  return (
    <div className={`scene-selector-full ${disabled ? 'disabled' : ''}`}>
      <div className="scene-categories">
        {categories.map(cat => (
          <button
            key={cat}
            className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="speed-control-scene">
        <label>Velocidade da Cena: {speed}%</label>
        <input
          type="range"
          min="20"
          max="200"
          value={speed}
          onChange={(e) => setSpeed(parseInt(e.target.value))}
          className="speed-slider-scene"
          disabled={disabled}
        />
      </div>

      <div className="scenes-grid-full">
        {filteredScenes.map((scene) => (
          <button
            key={scene.id}
            className={`scene-btn-full ${selectedScene === scene.id ? 'active' : ''}`}
            onClick={() => handleSceneSelect(scene.id)}
            disabled={disabled}
            title={scene.name}
          >
            <span className="scene-icon-full">{scene.icon}</span>
            <span className="scene-name-full">{scene.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default SceneSelector
