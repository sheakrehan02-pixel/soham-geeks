/**
 * MindLink BLE Configuration
 * UUIDs for the wearable device – update to match your hardware
 */

/** Nordic UART Service – common for BLE serial; replace with your device's service UUID */
export const MINDLINK_SERVICE_UUID = '6E400001-B5A3-F393-E0A9-E50E24DCCA9E';

/** RX Characteristic – device writes sensor data here; replace with your device's characteristic UUID */
export const MINDLINK_DATA_CHARACTERISTIC_UUID = '6E400003-B5A3-F393-E0A9-E50E24DCCA9E';

/** Optional: device name filter (empty = show all devices) */
export const MINDLINK_DEVICE_NAME_PREFIX = '';
