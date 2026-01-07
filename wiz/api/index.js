import dgram from 'dgram';

const WIZ_PORT = 38899;
const DEFAULT_LAMP_IP = '192.168.1.3';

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

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { method, url, body, query } = req;
  const path = url.replace('/api/', '');

  try {
    let result;

    switch (path) {
      case 'status':
        if (method === 'GET') {
          const ip = query.ip || DEFAULT_LAMP_IP;
          const response = await sendToLamp(ip, { method: 'getPilot' });
          result = { success: true, data: response };
        }
        break;

      case 'power':
        if (method === 'POST') {
          const { state, ip = DEFAULT_LAMP_IP } = body;
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params: { state: Boolean(state) }
          });
          result = { success: true, data: response };
        }
        break;

      case 'brightness':
        if (method === 'POST') {
          const { brightness, ip = DEFAULT_LAMP_IP } = body;
          const dimming = Math.max(10, Math.min(100, parseInt(brightness)));
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params: { state: true, dimming }
          });
          result = { success: true, data: response };
        }
        break;

      case 'temperature':
        if (method === 'POST') {
          const { temperature, ip = DEFAULT_LAMP_IP } = body;
          const temp = Math.max(2200, Math.min(6500, parseInt(temperature)));
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params: { state: true, temp }
          });
          result = { success: true, data: response };
        }
        break;

      case 'color':
        if (method === 'POST') {
          const { r, g, b, ip = DEFAULT_LAMP_IP } = body;
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params: {
              state: true,
              r: Math.max(0, Math.min(255, parseInt(r))),
              g: Math.max(0, Math.min(255, parseInt(g))),
              b: Math.max(0, Math.min(255, parseInt(b)))
            }
          });
          result = { success: true, data: response };
        }
        break;

      case 'scene':
        if (method === 'POST') {
          const { sceneId, speed, ip = DEFAULT_LAMP_IP } = body;
          const params = { state: true, sceneId: parseInt(sceneId) };
          if (speed !== undefined) {
            params.speed = Math.max(20, Math.min(200, parseInt(speed)));
          }
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params
          });
          result = { success: true, data: response };
        }
        break;

      case 'speed':
        if (method === 'POST') {
          const { speed, ip = DEFAULT_LAMP_IP } = body;
          const speedValue = Math.max(20, Math.min(200, parseInt(speed)));
          const response = await sendToLamp(ip, {
            method: 'setPilot',
            params: { state: true, speed: speedValue }
          });
          result = { success: true, data: response };
        }
        break;

      case 'set-all':
        if (method === 'POST') {
          const { state, brightness, temperature, color, sceneId, speed, ip = DEFAULT_LAMP_IP } = body;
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
          result = { success: true, data: response };
        }
        break;

      case 'system':
        if (method === 'GET') {
          const ip = query.ip || DEFAULT_LAMP_IP;
          const response = await sendToLamp(ip, { method: 'getSystemConfig' });
          result = { success: true, data: response };
        }
        break;

      default:
        res.status(404).json({ success: false, error: 'Route not found' });
        return;
    }

    if (result) {
      res.status(200).json(result);
    } else {
      res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

