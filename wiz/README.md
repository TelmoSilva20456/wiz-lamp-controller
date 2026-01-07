# WiZ Lamp Controller

A beautiful React web application to control your WiZ smart lamp locally via UDP.

![WiZ Controller](https://img.shields.io/badge/WiZ-Smart%20Lamp-7c5cff)

## Features

- 💡 **Power Control** - Turn your lamp on/off
- 🔆 **Brightness** - Adjust brightness from 10% to 100%
- 🎨 **Color Picker** - Choose from preset colors or pick any custom RGB color
- 🌡️ **Temperature** - Set color temperature from warm (2200K) to cool daylight (6500K)
- 🎭 **32 Scenes** - Select from built-in scenes like Ocean, Sunset, Party, and more
- 📡 **Real-time Status** - See connection status and lamp state
- ✨ **Beautiful UI** - Modern, responsive design with ambient glow effects

## Prerequisites

- Node.js 18+ installed
- A WiZ smart lamp on your local network
- Know your lamp's IP address (default: `192.168.1.3`)

## Installation

```bash
# Install dependencies
npm install

# Start both the backend server and React frontend
npm run dev
```

The app will be available at:
- **Local**: `http://localhost:3000`
- **Network**: `http://<YOUR_IP>:3000` (shown in console when starting)

Both the frontend (port 3000) and backend API (port 3001) are accessible from any device on your local network.

## Configuration

To change the lamp IP address, edit the `lampIp` state in `src/App.jsx`:

```javascript
const [lampIp] = useState('192.168.1.3')
```

Or modify the `DEFAULT_LAMP_IP` in `server/index.js`:

```javascript
const DEFAULT_LAMP_IP = '192.168.1.3'
```

## How It Works

WiZ smart lamps communicate via UDP on port 38899. Since browsers cannot send UDP packets directly, this app uses:

1. **Backend Server** (Node.js/Express) - Receives HTTP requests and forwards them as UDP packets to the lamp
2. **React Frontend** - Provides a beautiful interface to control the lamp

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | Get current lamp state |
| `/api/power` | POST | Turn lamp on/off |
| `/api/brightness` | POST | Set brightness (10-100) |
| `/api/temperature` | POST | Set color temp (2200-6500K) |
| `/api/color` | POST | Set RGB color |
| `/api/scene` | POST | Set scene (1-32) |

## WiZ Protocol

The app uses the official WiZ local UDP protocol:

```json
// Get status
{"method": "getPilot"}

// Set state
{"method": "setPilot", "params": {"state": true, "dimming": 80}}

// Set color
{"method": "setPilot", "params": {"state": true, "r": 255, "g": 100, "b": 50}}

// Set temperature
{"method": "setPilot", "params": {"state": true, "temp": 4000}}

// Set scene
{"method": "setPilot", "params": {"state": true, "sceneId": 4}}
```

## Network Access

The application is configured to be accessible from any device on your local network:

- **Frontend**: Accessible on port 3000 from any device
- **Backend API**: Accessible on port 3001 from any device
- **Firewall**: Make sure ports 3000 and 3001 are not blocked

When you start the app, it will display your local IP address in the console. Use that IP to access from other devices:
- Phone/Tablet: `http://<YOUR_IP>:3000`
- Other computers: `http://<YOUR_IP>:3000`

## Troubleshooting

### Lamp not connecting?

1. Ensure your lamp is powered on and connected to WiFi
2. Verify the lamp IP address is correct
3. Make sure you're on the same network as the lamp
4. Check if UDP port 38899 is not blocked by firewall

### Cannot access from other devices?

1. Check that your firewall allows connections on ports 3000 and 3001
2. Verify you're on the same WiFi network
3. Use the IP address shown in the console (not localhost)
4. On macOS, you may need to allow Node.js in System Preferences > Security & Privacy

### Finding your lamp's IP

Use the WiZ app on your phone, or scan your network:

```bash
# macOS/Linux
arp -a | grep -i wiz
```

## License

MIT

