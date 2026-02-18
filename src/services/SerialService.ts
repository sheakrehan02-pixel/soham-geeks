/**
 * SerialService – USB / cable connection via Web Serial API
 * Connects to MindLink device over serial (USB cable).
 * Works in Chrome, Edge on desktop; not available on mobile web.
 */

import { Platform } from 'react-native';

declare global {
  interface Navigator {
    serial?: {
      requestPort: (options?: { filters?: { usbVendorId?: number; usbProductId?: number }[] }) => Promise<SerialPort>;
      getPorts: () => Promise<SerialPort[]>;
    };
  }
}

interface SerialPort {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
}

/** Default baud rate for MindLink serial communication */
const SERIAL_BAUD_RATE = 9600;

let activePort: SerialPort | null = null;
let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
let readAborted = false;

export type SerialConnectionState = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface SerialServiceCallbacks {
  onDataReceived?: (rawText: string) => void;
  onStateChange?: (state: SerialConnectionState, error?: string) => void;
}

const callbackListeners: SerialServiceCallbacks[] = [];

function invokeAll<K extends keyof SerialServiceCallbacks>(
  key: K,
  ...args: Parameters<NonNullable<SerialServiceCallbacks[K]>>
) {
  callbackListeners.forEach((cb) => (cb[key] as (...a: unknown[]) => void)?.(...args));
}

export function isSerialAvailable(): boolean {
  if (Platform.OS !== 'web') return false;
  try {
    return typeof navigator !== 'undefined' && 'serial' in navigator;
  } catch {
    return false;
  }
}

export function setSerialCallbacks(cb: SerialServiceCallbacks) {
  if (Object.keys(cb).length === 0) {
    callbackListeners.length = 0;
    return;
  }
  callbackListeners.push(cb);
}

async function readLoop(port: SerialPort) {
  if (!port.readable) return;
  reader = port.readable.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (!readAborted) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split(/\r?\n/);
        buffer = parts.pop() ?? '';
        for (const part of parts) {
          const trimmed = part.trim();
          if (trimmed) invokeAll('onDataReceived', trimmed);
        }
      }
    }
    if (buffer.trim()) invokeAll('onDataReceived', buffer.trim());
  } catch (e) {
    if (!readAborted) {
      invokeAll('onStateChange', 'error', e instanceof Error ? e.message : String(e));
    }
  } finally {
    reader?.releaseLock();
    reader = null;
  }
}

export async function connectSerial(): Promise<boolean> {
  if (!isSerialAvailable() || !navigator.serial) {
    invokeAll('onStateChange', 'error', 'Serial not supported in this browser');
    return false;
  }

  invokeAll('onStateChange', 'connecting');

  try {
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: SERIAL_BAUD_RATE });
    activePort = port;
    readAborted = false;
    invokeAll('onStateChange', 'connected');
    readLoop(port);
    return true;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    invokeAll('onStateChange', 'error', msg);
    return false;
  }
}

export async function disconnectSerial(): Promise<void> {
  readAborted = true;
  if (reader) {
    try {
      await reader.cancel();
    } catch {
      // ignore
    }
  }
  if (activePort) {
    try {
      await activePort.close();
    } catch {
      // ignore
    }
    activePort = null;
  }
  invokeAll('onStateChange', 'disconnected');
}
