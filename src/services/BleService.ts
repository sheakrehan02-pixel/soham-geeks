/**
 * BleService – Native BLE connection to MindLink wearable
 * Scans, connects, and streams sensor data via Bluetooth Low Energy.
 * Used only on iOS/Android; web falls back to simulation.
 */

import { Platform } from 'react-native';
import {
  MINDLINK_SERVICE_UUID,
  MINDLINK_DATA_CHARACTERISTIC_UUID,
  MINDLINK_DEVICE_NAME_PREFIX,
} from '../config/ble';

export interface BleDevice {
  id: string;
  name: string | null;
  localName?: string | null;
}

export type BleConnectionState = 'idle' | 'scanning' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface BleServiceCallbacks {
  onDeviceFound?: (device: BleDevice) => void;
  onDataReceived?: (rawText: string) => void;
  onStateChange?: (state: BleConnectionState, error?: string) => void;
}

let BleManager: typeof import('react-native-ble-plx').BleManager | null = null;
let managerInstance: InstanceType<typeof import('react-native-ble-plx').BleManager> | null = null;

function getBleManager() {
  if (Platform.OS === 'web') return null;
  if (!BleManager) {
    try {
      BleManager = require('react-native-ble-plx').BleManager;
    } catch {
      return null;
    }
  }
  if (!managerInstance) {
    managerInstance = new BleManager();
  }
  return managerInstance;
}

export function isBleAvailable(): boolean {
  if (Platform.OS === 'web') return false;
  try {
    return getBleManager() !== null;
  } catch {
    return false;
  }
}

const callbackList: BleServiceCallbacks[] = [];
let connectedDeviceId: string | null = null;
let subscription: { remove: () => void } | null = null;

function invokeAll<K extends keyof BleServiceCallbacks>(
  key: K,
  ...args: Parameters<NonNullable<BleServiceCallbacks[K]>>
) {
  callbackList.forEach((cb) => (cb[key] as (...a: unknown[]) => void)?.(...args));
}

export function setBleCallbacks(cb: BleServiceCallbacks) {
  if (Object.keys(cb).length === 0) {
    callbackList.length = 0;
    return;
  }
  callbackList.push(cb);
}

export async function requestBluetoothPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { PERMISSIONS, RESULTS, check, request } = await import('react-native-permissions');
    const permissions =
      Platform.OS === 'ios'
        ? [PERMISSIONS.IOS.BLUETOOTH]
        : [PERMISSIONS.ANDROID.BLUETOOTH_SCAN, PERMISSIONS.ANDROID.BLUETOOTH_CONNECT];

    for (const perm of permissions) {
      const status = await check(perm);
      if (status !== RESULTS.GRANTED) {
        const result = await request(perm);
        if (result !== RESULTS.GRANTED) return false;
      }
    }
    return true;
  } catch {
    return true; // Permissions may be handled by native; allow to proceed
  }
}

export async function startDeviceScan(): Promise<void> {
  const manager = getBleManager();
  if (!manager) {
    invokeAll('onStateChange', 'error', 'Bluetooth not available');
    return;
  }

  const hasPermission = await requestBluetoothPermissions();
  if (!hasPermission) {
    invokeAll('onStateChange', 'error', 'Bluetooth permission denied');
    return;
  }

  invokeAll('onStateChange', 'scanning');

  manager.startDeviceScan(
    null,
    { allowDuplicates: false },
    (error, device) => {
      if (error) {
        manager.stopDeviceScan();
        invokeAll('onStateChange', 'error', error.message);
        return;
      }
      if (device) {
        const name = device.localName ?? device.name ?? null;
        const matchesFilter =
          !MINDLINK_DEVICE_NAME_PREFIX ||
          (name && name.toUpperCase().includes(MINDLINK_DEVICE_NAME_PREFIX.toUpperCase()));
        if (matchesFilter) {
          invokeAll('onDeviceFound', {
          id: device.id,
          name,
          localName: device.localName,
        });
        }
      }
    }
  );
}

export function stopDeviceScan(): void {
  const manager = getBleManager();
  if (manager) {
    manager.stopDeviceScan();
  }
  if (connectedDeviceId === null) {
          invokeAll('onStateChange', 'idle');
  }
}

export async function connectToDevice(deviceId: string): Promise<boolean> {
  const manager = getBleManager();
  if (!manager) return false;

  stopDeviceScan();
  invokeAll('onStateChange', 'connecting');

  try {
    const device = await manager.connectToDevice(deviceId);
    connectedDeviceId = device.id;
    await device.discoverAllServicesAndCharacteristics();
    invokeAll('onStateChange', 'connected');

    subscription = device.monitorCharacteristicForService(
      MINDLINK_SERVICE_UUID,
      MINDLINK_DATA_CHARACTERISTIC_UUID,
      (err, char) => {
        if (err) return;
        if (char?.value) {
          const decoded = base64Decode(char.value);
          invokeAll('onDataReceived', decoded);
        }
      }
    );

    return true;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    invokeAll('onStateChange', 'error', msg);
    connectedDeviceId = null;
    return false;
  }
}

export async function disconnectDevice(): Promise<void> {
  subscription?.remove();
  subscription = null;

  const manager = getBleManager();
  if (manager && connectedDeviceId) {
    try {
      await manager.cancelDeviceConnection(connectedDeviceId);
    } catch {
      // ignore
    }
    connectedDeviceId = null;
  }
  invokeAll('onStateChange', 'disconnected');
}

function base64Decode(base64: string): string {
  if (typeof atob !== 'undefined') {
    return decodeURIComponent(escape(atob(base64)));
  }
  try {
    return Buffer.from(base64, 'base64').toString('utf-8');
  } catch {
    return '';
  }
}

export function destroyBleManager(): void {
  subscription?.remove();
  subscription = null;
  connectedDeviceId = null;
  if (managerInstance) {
    managerInstance.destroy();
    managerInstance = null;
  }
}
