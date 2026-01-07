import { useState, useEffect } from 'react'

function SystemInfo({ systemInfo, lampState, lampIp }) {

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const systemRes = await fetch(`/api/system?ip=${lampIp}`)
        const systemData = await systemRes.json()
        
        if (systemData.success) {
          setSystemInfo(systemData.data)
        }
      } catch (error) {
        console.error('Failed to fetch info:', error)
      }
    }
    
    fetchInfo()
  }, [lampIp])

  return (
    <div className="system-info">
      <div className="control-card">
        <h3>📡 Estado Atual</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Estado:</span>
            <span className={`info-value ${lampState.isOn ? 'on' : 'off'}`}>
              {lampState.isOn ? 'Ligado' : 'Desligado'}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Brilho:</span>
            <span className="info-value">{lampState.brightness}%</span>
          </div>
          <div className="info-item">
            <span className="info-label">Temperatura:</span>
            <span className="info-value">{lampState.temperature}K</span>
          </div>
          <div className="info-item">
            <span className="info-label">Cor RGB:</span>
            <span className="info-value">
              ({lampState.color.r}, {lampState.color.g}, {lampState.color.b})
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Cena:</span>
            <span className="info-value">
              {lampState.scene ? `Cena #${lampState.scene}` : 'Nenhuma'}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">IP:</span>
            <span className="info-value">{lampIp}</span>
          </div>
        </div>
      </div>

      {systemInfo && (
        <div className="control-card">
          <h3>⚙️ Informação do Sistema</h3>
          <div className="info-grid">
            {systemInfo.result && Object.entries(systemInfo.result).map(([key, value]) => (
              <div key={key} className="info-item">
                <span className="info-label">{key}:</span>
                <span className="info-value">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

export default SystemInfo

