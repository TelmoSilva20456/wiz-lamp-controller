import { useState, useEffect, useCallback, useRef } from 'react'
import LampVisualization from './components/LampVisualization'
import PowerButton from './components/PowerButton'
import BrightnessSlider from './components/BrightnessSlider'
import TemperatureSlider from './components/TemperatureSlider'
import StatusIndicator from './components/StatusIndicator'
import SceneSelector from './components/SceneSelector'
import AdvancedControls from './components/AdvancedControls'
import PresetsManager from './components/PresetsManager'
import SystemInfo from './components/SystemInfo'
import EffectControls from './components/EffectControls'

function App() {
  const [lampState, setLampState] = useState({
    isOn: false,
    brightness: 100,
    color: { r: 255, g: 255, b: 255 },
    temperature: 4000,
    scene: null,
    speed: 100,
    connected: false,
    loading: true
  })

  const [lampIp] = useState('192.168.1.3')
  const [systemInfo, setSystemInfo] = useState(null)
  const [activeTab, setActiveTab] = useState('basic')
  const advancedControlsRef = useRef(null)
  const effectControlsRef = useRef(null)

  const fetchStatus = useCallback(async () => {
    try {
      const response = await fetch(`/api/status?ip=${lampIp}`)
      const data = await response.json()
      
      if (data.success && data.data?.result) {
        const result = data.data.result
        setLampState(prev => ({
          ...prev,
          isOn: result.state ?? false,
          brightness: result.dimming ?? 100,
          color: {
            r: result.r ?? 255,
            g: result.g ?? 255,
            b: result.b ?? 255
          },
          temperature: result.temp ?? 4000,
          scene: result.sceneId ?? null,
          speed: result.speed ?? 100,
          connected: true,
          loading: false
        }))
      } else {
        setLampState(prev => ({ ...prev, connected: false, loading: false }))
      }
    } catch (error) {
      console.error('Failed to fetch lamp status:', error)
      setLampState(prev => ({ ...prev, connected: false, loading: false }))
    }
  }, [lampIp])

  const fetchSystemInfo = useCallback(async () => {
    try {
      const response = await fetch(`/api/system?ip=${lampIp}`)
      const data = await response.json()
      if (data.success) {
        setSystemInfo(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch system info:', error)
    }
  }, [lampIp])

  useEffect(() => {
    fetchStatus()
    fetchSystemInfo()
    const interval = setInterval(fetchStatus, 5000)
    return () => clearInterval(interval)
  }, [fetchStatus, fetchSystemInfo])

  const togglePower = async () => {
    const newState = !lampState.isOn
    setLampState(prev => ({ ...prev, isOn: newState }))
    
    try {
      await fetch('/api/power', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: newState, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to toggle power:', error)
      setLampState(prev => ({ ...prev, isOn: !newState }))
    }
  }

  const setBrightness = async (brightness) => {
    setLampState(prev => ({ ...prev, brightness }))
    
    try {
      await fetch('/api/brightness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brightness, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to set brightness:', error)
    }
  }

  const setTemperature = async (temperature) => {
    setLampState(prev => ({ ...prev, temperature }))
    
    try {
      await fetch('/api/temperature', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ temperature, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to set temperature:', error)
    }
  }

  const setColor = async (color) => {
    setLampState(prev => ({ ...prev, color }))
    
    try {
      await fetch('/api/color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...color, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to set color:', error)
    }
  }

  const setScene = async (sceneId, speed) => {
    setLampState(prev => ({ ...prev, scene: sceneId }))
    
    try {
      await fetch('/api/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneId, speed, ip: lampIp })
      })
    } catch (error) {
      console.error('Failed to set scene:', error)
    }
  }

  const currentColor = lampState.isOn 
    ? `rgb(${lampState.color.r}, ${lampState.color.g}, ${lampState.color.b})`
    : 'rgb(40, 40, 45)'

  return (
    <div className="app">
      <div className="background-glow" style={{ 
        '--glow-color': lampState.isOn ? currentColor : 'transparent',
        '--glow-opacity': lampState.isOn ? lampState.brightness / 100 * 0.3 : 0
      }} />
      
      <header className="header">
        <div className="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18h6"/>
            <path d="M10 22h4"/>
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
          </svg>
          <span>WiZ Controller</span>
          <span className="version-badge">Pro</span>
        </div>
        <StatusIndicator 
          connected={lampState.connected} 
          loading={lampState.loading}
          ip={lampIp}
        />
      </header>

      <main className="main">
        <section className="lamp-section">
          <LampVisualization 
            isOn={lampState.isOn}
            color={lampState.color}
            brightness={lampState.brightness}
          />
          <PowerButton 
            isOn={lampState.isOn} 
            onClick={togglePower}
            disabled={!lampState.connected}
          />
        </section>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'basic' ? 'active' : ''}`}
            onClick={() => setActiveTab('basic')}
          >
            <span>⚡</span> Básico
          </button>
          <button 
            className={`tab ${activeTab === 'scenes' ? 'active' : ''}`}
            onClick={() => setActiveTab('scenes')}
          >
            <span>🎭</span> Cenas
          </button>
          <button 
            className={`tab ${activeTab === 'advanced' ? 'active' : ''}`}
            onClick={() => setActiveTab('advanced')}
          >
            <span>⚙️</span> Avançado
          </button>
          <button 
            className={`tab ${activeTab === 'presets' ? 'active' : ''}`}
            onClick={() => setActiveTab('presets')}
          >
            <span>💾</span> Presets
          </button>
          <button 
            className={`tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            <span>ℹ️</span> Info
          </button>
        </div>

        <section className="controls-section">
          {activeTab === 'basic' && (
            <>
              <div className="control-card">
                <h3>Brilho</h3>
                <BrightnessSlider 
                  value={lampState.brightness}
                  onChange={setBrightness}
                  disabled={!lampState.connected || !lampState.isOn}
                />
              </div>

              <div className="control-card">
                <h3>Temperatura</h3>
                <TemperatureSlider 
                  value={lampState.temperature}
                  onChange={setTemperature}
                  disabled={!lampState.connected || !lampState.isOn}
                />
              </div>
            </>
          )}


          {activeTab === 'scenes' && (
            <SceneSelector
              selectedScene={lampState.scene}
              onSelect={setScene}
              disabled={!lampState.connected}
              lampIp={lampIp}
              onStateUpdate={(newState) => {
                setLampState(prev => ({ ...prev, ...newState }))
              }}
            />
          )}

          {activeTab === 'advanced' && (
            <>
              <div className="control-card">
                <button
                  className="stop-all-animations-btn"
                  onClick={() => {
                    if (advancedControlsRef.current) {
                      advancedControlsRef.current.stopAll()
                    }
                    if (effectControlsRef.current) {
                      effectControlsRef.current.stopAll()
                    }
                  }}
                  disabled={!lampState.connected}
                >
                  <span className="stop-icon">⏹</span>
                  Parar Todas as Animações
                </button>
              </div>
              <AdvancedControls
                ref={advancedControlsRef}
                lampState={lampState}
                setLampState={setLampState}
                disabled={!lampState.connected || !lampState.isOn}
                lampIp={lampIp}
              />
              <EffectControls
                ref={effectControlsRef}
                disabled={!lampState.connected}
                lampIp={lampIp}
                lampState={lampState}
                setLampState={setLampState}
              />
            </>
          )}

          {activeTab === 'presets' && (
            <PresetsManager
              lampState={lampState}
              disabled={!lampState.connected}
              lampIp={lampIp}
            />
          )}

          {activeTab === 'info' && (
            <SystemInfo
              systemInfo={systemInfo}
              lampState={lampState}
              lampIp={lampIp}
            />
          )}
        </section>
      </main>

      <footer className="footer">
        <p>WiZ Smart Lamp Controller Pro • {lampIp}</p>
      </footer>
    </div>
  )
}

export default App
