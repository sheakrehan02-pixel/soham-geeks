/**
 * useSensorData - React hook bridging data layer to UI.
 * Subscribes to BluetoothService and provides current sensor values.
 * Supports both simulation (web) and BLE device connection (native).
 */

import { useState, useEffect, useCallback } from 'react';
import {
  subscribeToSensorData,
  connectToDevice,
  connectToSerial,
  disconnectDevice,
  SIMULATION_MODE,
  getConnectionMode,
} from '../services/BluetoothService';
import {
  isBleAvailable,
  startDeviceScan,
  stopDeviceScan,
  setBleCallbacks,
  type BleDevice,
} from '../services/BleService';
import { isSerialAvailable } from '../services/SerialService';
import type { SensorData } from '../types/sensor';

export interface UseSensorDataResult {
  data: SensorData;
  isConnected: boolean;
  connect: (deviceId?: string) => Promise<void>;
  connectSerial: () => Promise<void>;
  disconnect: () => void;
  mode: 'simulated' | 'bluetooth' | 'serial';
  bleAvailable: boolean;
  serialAvailable: boolean;
  devices: BleDevice[];
  isScanning: boolean;
  startScan: () => Promise<void>;
  stopScan: () => void;
}

export function useSensorData(): UseSensorDataResult {
  const [data, setData] = useState<SensorData>({
    emg: 0,
    temperature: 0,
    timestamp: 0,
  });
  const [isConnected, setIsConnected] = useState(false);
  const [devices, setDevices] = useState<BleDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const bleAvailable = isBleAvailable();
  const serialAvailable = isSerialAvailable();

  useEffect(() => {
    const unsubscribe = subscribeToSensorData((newData) => {
      setData(newData);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!bleAvailable) return;
    setBleCallbacks({
      onDeviceFound: (device) => {
        setDevices((prev) => {
          if (prev.some((d) => d.id === device.id)) return prev;
          return [...prev, device];
        });
      },
      onStateChange: (state) => {
        if (state === 'scanning') setIsScanning(true);
        else setIsScanning(false);
        if (state === 'disconnected' || state === 'error') {
          setIsConnected(false);
        }
      },
    });
    return () => {
      setBleCallbacks({});
    };
  }, [bleAvailable]);

  const connect = useCallback(
    async (deviceId?: string) => {
      if (SIMULATION_MODE && !deviceId) {
        const ok = await connectToDevice();
        setIsConnected(ok);
        return;
      }
      if (deviceId) {
        const ok = await connectToDevice(deviceId);
        setIsConnected(ok);
        if (ok) stopDeviceScan();
      }
    },
    []
  );

  const connectSerial = useCallback(async () => {
    const ok = await connectToSerial();
    setIsConnected(ok);
  }, []);

  const disconnect = useCallback(() => {
    disconnectDevice();
    setIsConnected(false);
  }, []);

  const startScan = useCallback(async () => {
    if (bleAvailable) {
      setDevices([]);
      await startDeviceScan();
    } else if (!serialAvailable) {
      await connect();
    }
  }, [bleAvailable, serialAvailable, connect]);

  const stopScan = useCallback(() => {
    if (bleAvailable) stopDeviceScan();
  }, [bleAvailable]);

  return {
    data,
    isConnected,
    connect,
    connectSerial,
    disconnect,
    mode: getConnectionMode() as 'simulated' | 'bluetooth' | 'serial',
    bleAvailable,
    serialAvailable,
    devices,
    isScanning,
    startScan,
    stopScan,
  };
}
