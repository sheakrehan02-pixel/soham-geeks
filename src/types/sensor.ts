/**
 * MindLink Sensor Data Types
 * Raw values from the wearable device - no interpretation or analysis.
 */

export interface SensorData {
  emg: number;
  temperature: number;
  timestamp: number;
}

export interface ParsedDataPacket {
  type: 'emg' | 'temperature';
  value: number;
}

/** Human-readable format from device: "EMG:123.45,TEMP:36.5" */
export const DATA_IDENTIFIERS = {
  EMG: 'EMG',
  TEMP: 'TEMP',
} as const;
