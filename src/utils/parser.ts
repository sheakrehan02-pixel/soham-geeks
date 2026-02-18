/**
 * Data Parser - Categorizes raw Bluetooth text into EMG and temperature values.
 * No transformation beyond basic categorization. Values remain descriptive.
 */

import { ParsedDataPacket, DATA_IDENTIFIERS } from '../types/sensor';

/**
 * Parses a text packet from the MindLink device.
 * Expected format: "EMG:123.45,TEMP:36.5" or similar comma-separated key:value pairs.
 */
export function parseDataPacket(rawText: string): ParsedDataPacket[] {
  const results: ParsedDataPacket[] = [];

  try {
    const pairs = rawText.split(',').map((s) => s.trim());

    for (const pair of pairs) {
      const [key, valueStr] = pair.split(':').map((s) => s.trim());

      if (!key || valueStr === undefined) continue;

      const value = parseFloat(valueStr);
      if (isNaN(value)) continue;

      const upperKey = key.toUpperCase();

      if (upperKey === DATA_IDENTIFIERS.EMG) {
        results.push({ type: 'emg', value });
      } else if (upperKey === DATA_IDENTIFIERS.TEMP || key.toUpperCase() === 'TEMPERATURE') {
        results.push({ type: 'temperature', value });
      }
    }
  } catch {
    // Silently ignore malformed packets
  }

  return results;
}
