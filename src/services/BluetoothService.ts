/**
 * Bluetooth Service - Data-handling layer for MindLink wearable communication.
 * Receives data packets, parses into EMG and temperature, forwards to UI.
 * No storage, no analysis, no interpretation.
 */

import { Platform } from 'react-native';
import { parseDataPacket } from '../utils/parser';
import type { SensorData } from '../types/sensor';
import { isBleAvailable } from './BleService';

export type DataCallback = (data: SensorData) => void;

/** Web uses simulation; native tries BLE when available */
export const SIMULATION_MODE = Platform.OS === 'web' || !isBleAvailable();

// Current state - held in memory only, never persisted
let latestData: SensorData = {
  emg: 0,
  temperature: 0,
  timestamp: 0,
};

// Session history for Trends visualization (last 60 seconds, ~600 points max)
const HISTORY_MAX = 150;
let sessionHistory: SensorData[] = [];
let sessionStartTime: number | null = null;

let listeners: DataCallback[] = [];
let historyListeners: ((history: SensorData[]) => void)[] = [];
let simulationInterval: ReturnType<typeof setInterval> | null = null;

function notifyListeners(data: SensorData) {
  latestData = data;
  listeners.forEach((cb) => cb(data));

  // Update session history for Trends (in-memory only)
  sessionHistory.push(data);
  if (sessionHistory.length > HISTORY_MAX) sessionHistory.shift();
  historyListeners.forEach((cb) => cb([...sessionHistory]));
}

/**
 * Process incoming raw text from Bluetooth stream.
 * Parses and forwards to UI layer immediately.
 */
export function processIncomingData(rawText: string) {
  const packets = parseDataPacket(rawText);

  const update: Partial<SensorData> = {
    timestamp: Date.now(),
  };

  for (const p of packets) {
    if (p.type === 'emg') update.emg = p.value;
    if (p.type === 'temperature') update.temperature = p.value;
  }

  if (Object.keys(update).length > 1) {
    notifyListeners({
      ...latestData,
      ...update,
    });
  }
}

/**
 * Subscribe to sensor data updates.
 * Returns unsubscribe function.
 */
export function subscribeToSensorData(callback: DataCallback): () => void {
  listeners.push(callback);
  callback(latestData);

  return () => {
    listeners = listeners.filter((l) => l !== callback);
  };
}

/**
 * Get current sensor values (for one-off reads).
 */
export function getCurrentSensorData(): SensorData {
  return { ...latestData };
}

/**
 * Get session history for Trends visualization (in-memory, cleared on disconnect).
 */
export function getSessionHistory(): SensorData[] {
  return [...sessionHistory];
}

export function subscribeToSessionHistory(callback: (history: SensorData[]) => void): () => void {
  historyListeners.push(callback);
  callback([...sessionHistory]);
  return () => {
    historyListeners = historyListeners.filter((l) => l !== callback);
  };
}

export function getSessionDuration(): number {
  if (!sessionStartTime) return 0;
  return Math.floor((Date.now() - sessionStartTime) / 1000);
}

/**
 * Start simulated data stream for testing.
 * Generates benign values in expected ranges.
 */
export function startSimulation() {
  if (simulationInterval) return;
  sessionStartTime = Date.now();
  sessionHistory = [];

  const baseEmg = 50;
  const baseTemp = 36.5;

  simulationInterval = setInterval(() => {
    const emg = baseEmg + Math.sin(Date.now() / 500) * 20 + (Math.random() - 0.5) * 10;
    const temp = baseTemp + (Math.random() - 0.5) * 0.4;
    const packet = `EMG:${emg.toFixed(2)},TEMP:${temp.toFixed(2)}`;
    processIncomingData(packet);
  }, 100);
}

/**
 * Stop simulated data stream.
 */
export function stopSimulation() {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
}

export type ConnectionMode = 'simulated' | 'bluetooth' | 'serial';

let connectionMode: ConnectionMode = 'simulated';

export function getConnectionMode(): ConnectionMode {
  return connectionMode;
}

/**
 * Connect to MindLink device via Bluetooth (native only).
 */
export async function connectToDevice(deviceId?: string): Promise<boolean> {
  if (SIMULATION_MODE && !deviceId) {
    connectionMode = 'simulated';
    startSimulation();
    return true;
  }

  if (!deviceId) return false;

  const { setBleCallbacks, connectToDevice: bleConnect } = await import('./BleService');

  setBleCallbacks({
    onDataReceived: (raw: string) => processIncomingData(raw),
    onStateChange: (state) => {
      if (state === 'disconnected' || state === 'error') {
        disconnectDevice();
      }
    },
  });

  connectionMode = 'bluetooth';
  const ok = await bleConnect(deviceId);
  if (ok) {
    sessionStartTime = Date.now();
    sessionHistory = [];
  }
  return ok;
}

/**
 * Connect to MindLink device via USB cable (Web Serial API, Chrome/Edge).
 */
export async function connectToSerial(): Promise<boolean> {
  const { isSerialAvailable, connectSerial, setSerialCallbacks } = await import('./SerialService');

  if (!isSerialAvailable()) {
    return false;
  }

  setSerialCallbacks({
    onDataReceived: (raw: string) => processIncomingData(raw),
    onStateChange: (state, error) => {
      if (state === 'disconnected' || state === 'error') {
        disconnectDevice();
      }
    },
  });

  connectionMode = 'serial';
  const ok = await connectSerial();
  if (ok) {
    sessionStartTime = Date.now();
    sessionHistory = [];
  }
  return ok;
}

export function disconnectDevice() {
  stopSimulation();
  sessionStartTime = null;
  sessionHistory = [];
  historyListeners.forEach((cb) => cb([]));

  if (connectionMode === 'bluetooth') {
    import('./BleService').then(({ disconnectDevice: bleDisconnect }) => {
      bleDisconnect();
    });
  } else if (connectionMode === 'serial') {
    import('./SerialService').then(({ disconnectSerial }) => {
      disconnectSerial();
    });
  }
  connectionMode = 'simulated';
}
