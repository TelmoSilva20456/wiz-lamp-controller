import express from 'express';
import cors from 'cors';
import dgram from 'dgram';
import os from 'os';

const app = express();
const PORT = 3001;
const WIZ_PORT = 38899;
const DEFAULT_LAMP_IP = '192.168.1.3';

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.use(cors());
app.use(express.json());

// Send UDP message to WiZ lamp and wait for response
function sendToLamp(ip, message) {
  return new Promise((resolve, reject) => {
    const client = dgram.createSocket('udp4');
    const timeout = setTimeout(() => {
      client.close();
      reject(new Error('Lamp response timeout'));
    }, 3000);

    client.on('message', (msg) => {
      clearTimeout(timeout);
      client.close();
      try {
        resolve(JSON.parse(msg.toString()));
      } catch (e) {
        resolve({ raw: msg.toString() });
      }
    });

    client.on('error', (err) => {
      clearTimeout(timeout);
      client.close();
      reject(err);
    });

    const buffer = Buffer.from(JSON.stringify(message));
    client.send(buffer, 0, buffer.length, WIZ_PORT, ip, (err) => {
      if (err) {
        clearTimeout(timeout);
        client.close();
        reject(err);
      }
    });
  });
}

// ========== BASIC CONTROLS ==========

// Get lamp status
app.get('/api/status', async (req, res) => {
  const ip = req.query.ip || DEFAULT_LAMP_IP;
  try {
    const response = await sendToLamp(ip, { method: 'getPilot' });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Turn lamp on/off
app.post('/api/power', async (req, res) => {
  const { state, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params: { state: Boolean(state) }
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Set brightness (dimming: 10-100)
app.post('/api/brightness', async (req, res) => {
  const { brightness, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const dimming = Math.max(10, Math.min(100, parseInt(brightness)));
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params: { state: true, dimming }
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Set color temperature (temp: 2200-6500 Kelvin)
app.post('/api/temperature', async (req, res) => {
  const { temperature, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const temp = Math.max(2200, Math.min(6500, parseInt(temperature)));
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params: { state: true, temp }
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Set RGB color
app.post('/api/color', async (req, res) => {
  const { r, g, b, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params: {
        state: true,
        r: Math.max(0, Math.min(255, parseInt(r))),
        g: Math.max(0, Math.min(255, parseInt(g))),
        b: Math.max(0, Math.min(255, parseInt(b)))
      }
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Set scene (sceneId: 1-32)
app.post('/api/scene', async (req, res) => {
  const { sceneId, speed, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const params = { state: true, sceneId: parseInt(sceneId) };
    if (speed !== undefined) {
      params.speed = Math.max(20, Math.min(200, parseInt(speed)));
    }
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ========== ADVANCED FEATURES ==========

// Set speed for dynamic scenes (20-200)
app.post('/api/speed', async (req, res) => {
  const { speed, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const speedValue = Math.max(20, Math.min(200, parseInt(speed)));
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params: { state: true, speed: speedValue }
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Rhythm sync usa scene 31 (Pulse) que sincroniza com música
// Animações customizadas são feitas via cenas existentes ou animação manual de cores

// Set multiple parameters at once
app.post('/api/set-all', async (req, res) => {
  const { state, brightness, temperature, color, sceneId, speed, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const params = {};
    
    if (state !== undefined) params.state = Boolean(state);
    if (brightness !== undefined) params.dimming = Math.max(10, Math.min(100, parseInt(brightness)));
    if (temperature !== undefined) params.temp = Math.max(2200, Math.min(6500, parseInt(temperature)));
    if (color) {
      params.r = Math.max(0, Math.min(255, parseInt(color.r || 255)));
      params.g = Math.max(0, Math.min(255, parseInt(color.g || 255)));
      params.b = Math.max(0, Math.min(255, parseInt(color.b || 255)));
    }
    if (sceneId !== undefined) params.sceneId = parseInt(sceneId);
    if (speed !== undefined) params.speed = Math.max(20, Math.min(200, parseInt(speed)));
    
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ========== SYSTEM INFO ==========

// Get system config
app.get('/api/system', async (req, res) => {
  const ip = req.query.ip || DEFAULT_LAMP_IP;
  try {
    const response = await sendToLamp(ip, { method: 'getSystemConfig' });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Get model info (removed - not always supported)
// Get user config (removed - not always supported)

// ========== PRESETS & SCHEDULES ==========

// Save current state as preset
app.post('/api/preset/save', async (req, res) => {
  const { name, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    // Get current state
    const statusResponse = await sendToLamp(ip, { method: 'getPilot' });
    const currentState = statusResponse.result || {};
    
    // In a real app, you'd save this to a database
    // For now, we'll just return the state
    res.json({ 
      success: true, 
      data: { 
        name, 
        state: currentState,
        savedAt: new Date().toISOString()
      } 
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Apply preset
app.post('/api/preset/apply', async (req, res) => {
  const { preset, ip = DEFAULT_LAMP_IP } = req.body;
  try {
    const params = {};
    if (preset.state !== undefined) params.state = preset.state;
    if (preset.dimming) params.dimming = preset.dimming;
    if (preset.temp) params.temp = preset.temp;
    if (preset.r !== undefined) params.r = preset.r;
    if (preset.g !== undefined) params.g = preset.g;
    if (preset.b !== undefined) params.b = preset.b;
    if (preset.sceneId) params.sceneId = preset.sceneId;
    if (preset.speed) params.speed = preset.speed;
    
    const response = await sendToLamp(ip, {
      method: 'setPilot',
      params
    });
    res.json({ success: true, data: response });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ========== MULTI-DEVICE SUPPORT ==========

// Control multiple devices
app.post('/api/multi/set', async (req, res) => {
  const { devices, command } = req.body;
  try {
    const results = await Promise.allSettled(
      devices.map(ip => sendToLamp(ip, {
        method: 'setPilot',
        params: command
      }))
    );
    
    res.json({ 
      success: true, 
      data: results.map((r, i) => ({
        ip: devices[i],
        success: r.status === 'fulfilled',
        data: r.status === 'fulfilled' ? r.value : null,
        error: r.status === 'rejected' ? r.reason.message : null
      }))
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

const HOST = '0.0.0.0'; // Listen on all network interfaces
const localIP = getLocalIP();

app.listen(PORT, HOST, () => {
  console.log(`🔮 WiZ Lamp Controller API running on:`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://${localIP}:${PORT}`);
  console.log(`📡 Default lamp IP: ${DEFAULT_LAMP_IP}`);
  console.log(`✨ Full feature set enabled!`);
});
