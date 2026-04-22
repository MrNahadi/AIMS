# ESP32 Integration Guide

This guide connects a NodeMCU ESP32 to AIMS so the board can simulate live marine engine sensor readings and push them into the dashboard.

## Flow

The end-to-end path is:

`ESP32 -> POST /sensor-ingest -> GET /sensor-latest -> SensorInputForm -> POST /predict`

The backend stores the most recent payload from the ESP32, and the frontend can pull that payload into the existing 18-field form.

## Files Added

- `hardware/esp32_sensor_simulator/esp32_sensor_simulator.ino`
- `docs/ESP32_INTEGRATION_GUIDE.md`

## Backend Requirements

The backend now exposes:

- `POST /sensor-ingest`
- `GET /sensor-latest`

Run the backend so it is reachable on your local network, for example:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Important:

- `0.0.0.0` makes the API reachable from the ESP32 on the same Wi-Fi network.
- You must use your computer's LAN IP address inside the ESP32 sketch, not `localhost`.

## Find Your Computer IP

Use one of these commands on the machine running the backend:

```bash
hostname -I
```

or

```bash
ip addr
```

Example result:

```text
192.168.1.100
```

If your IP is `192.168.1.100`, then the ESP32 sketch should post to:

```text
http://192.168.1.100:8000/sensor-ingest
```

## ESP32 Setup

Open:

`hardware/esp32_sensor_simulator/esp32_sensor_simulator.ino`

Update these values:

```cpp
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* API_URL = "http://192.168.1.100:8000/sensor-ingest";
```

## What the Sketch Does

The sketch:

- connects the ESP32 to Wi-Fi
- simulates all 18 sensor fields required by AIMS
- adds small random jitter so readings do not look static
- rotates through multiple fault profiles every 45 seconds
- posts a new JSON payload every 5 seconds

Built-in profiles:

- Normal Cruise
- Cooling Stress
- Oil Degradation
- Air Intake Restriction
- Vibration Anomaly

## Arduino IDE Steps

1. Install Arduino IDE.
2. Add ESP32 board support if it is not already installed.
3. Select your ESP32 board.
4. Select the correct serial port.
5. Open `hardware/esp32_sensor_simulator/esp32_sensor_simulator.ino`.
6. Update Wi-Fi credentials and `API_URL`.
7. Upload the sketch.
8. Open Serial Monitor at `115200`.

## Validate the Integration

Once the board is running:

1. Start the FastAPI backend.
2. Start the React frontend.
3. Open the AIMS dashboard.
4. In the Sensor Input form, click `Load Live Data` or enable `Auto-sync`.
5. Confirm the form changes to `ESP32 Live`.
6. Click `Analyze` to run prediction on the latest board data.

## Quick API Checks

Before using the frontend, you can verify that the backend is receiving board data:

```bash
curl http://localhost:8000/sensor-latest
```

You should receive JSON containing:

- `sensor_data`
- `received_at`
- `source`

## Notes

- If the ESP32 cannot reach the backend, check firewall rules and confirm both devices are on the same network.
- If `GET /sensor-latest` returns `404`, the backend has not received a reading yet.
- The current implementation stores only the latest reading in memory. If you want history, we can add persistence next.
- The current frontend pulls live data into the form and then uses the existing `Analyze` button. If you want, the next step can make prediction run automatically after each live sync.
