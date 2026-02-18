# MindLink Application

A native mobile interface for visualizing physiological sensor data from the MindLink wearable device. The app receives raw EMG and temperature values via Bluetooth and displays them in real time—no analysis, interpretation, or storage.

## Architecture

- **UI layer**: Displays sensor values only
- **Data layer**: Bluetooth communication, parsing, and forwarding to UI
- **Data flow**: Device → Bluetooth → Parse → Display

## Project Structure

```
src/
├── components/     # UI components (SensorDisplay, ConnectionStatus)
├── hooks/          # useSensorData - bridges data layer to UI
├── screens/        # HomeScreen
├── services/       # BluetoothService - data handling
├── types/          # Sensor data types
└── utils/          # Parser for incoming data packets
```

## Running the App

### Web (browser)

```bash
npm run web:build
npm run web:serve
```

Then open **http://localhost:3000** in your browser.

Or in one command: `npm run web:dev` (builds first, then serves)

### Mobile (Expo Go / simulators)

```bash
npm start
```

Then press `i` for iOS simulator or `a` for Android emulator. Alternatively, scan the QR code with Expo Go on a physical device.

## Testing (Simulated Data)

By default, the app runs in **simulated mode** using bench-generated values. This allows validation without the MindLink hardware:

1. Tap **Start stream** to begin receiving simulated EMG and temperature data
2. Values update in real time
3. Tap **Stop stream** to pause

## Data Format

Expected Bluetooth packet format (human-readable):

```
EMG:123.45,TEMP:36.5
```

## Bluetooth Connection (iOS/Android)

The app supports real Bluetooth BLE connection on native builds:

1. **Create a development build** (BLE does not work in Expo Go):
   ```bash
   npx expo prebuild
   npx expo run:ios
   # or
   npx expo run:android
   ```

2. **Configure your device UUIDs** in `src/config/ble.ts`:
   - `MINDLINK_SERVICE_UUID` – your device's BLE service UUID
   - `MINDLINK_DATA_CHARACTERISTIC_UUID` – characteristic that streams sensor data
   - `MINDLINK_DEVICE_NAME_PREFIX` – optional filter (e.g. `"MindLink"`); empty = show all devices

3. **Data format**: The device should write text in the format `EMG:123.45,TEMP:36.5` to the data characteristic.

**Web** supports:
- **USB cable** – Chrome/Edge Web Serial API (connect device via USB)
- **Simulated** – test without hardware

## Compliance

- No human subject testing
- No data storage or transmission to external servers
- All validation uses simulated or bench-generated data
