/**
 * ConnectionStatus - Shows connection state and mode.
 * Supports Bluetooth, USB cable, and simulated connections.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, radii } from '../theme';
import type { BleDevice } from '../services/BleService';

interface ConnectionStatusProps {
  isConnected: boolean;
  mode: 'simulated' | 'bluetooth' | 'serial';
  onConnect: (deviceId?: string) => void;
  onConnectSerial?: () => void;
  onDisconnect: () => void;
  bleAvailable?: boolean;
  serialAvailable?: boolean;
  devices?: BleDevice[];
  isScanning?: boolean;
  onStartScan?: () => void;
  onStopScan?: () => void;
}

export function ConnectionStatus({
  isConnected,
  mode,
  onConnect,
  onConnectSerial,
  onDisconnect,
  bleAvailable = false,
  serialAvailable = false,
  devices = [],
  isScanning = false,
  onStartScan,
  onStopScan,
}: ConnectionStatusProps) {
  const showDevicePicker = bleAvailable && !isConnected && (isScanning || devices.length > 0);
  const hasDeviceOptions = bleAvailable || serialAvailable;

  const getModeLabel = () => {
    if (mode === 'bluetooth') return 'Bluetooth';
    if (mode === 'serial') return 'USB';
    return 'Simulated';
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.dot, isConnected ? styles.connected : styles.disconnected]} />
        <Text style={styles.statusText}>
          {isConnected ? 'Streaming' : isScanning ? 'Scanning...' : 'Disconnected'}
        </Text>
        <View style={styles.modeBadge}>
          <Text style={styles.modeText}>{getModeLabel()}</Text>
        </View>
      </View>

      {isConnected ? (
        <TouchableOpacity
          style={[styles.button, styles.disconnectBtn]}
          onPress={onDisconnect}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Stop stream</Text>
        </TouchableOpacity>
      ) : showDevicePicker ? (
        <View style={styles.deviceSection}>
          {isScanning && (
            <TouchableOpacity
              style={styles.stopScanBtn}
              onPress={onStopScan}
              activeOpacity={0.8}
            >
              <Text style={styles.stopScanText}>Stop scan</Text>
            </TouchableOpacity>
          )}
          {devices.map((d) => (
            <TouchableOpacity
              key={d.id}
              style={styles.deviceItem}
              onPress={() => onConnect(d.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.deviceName}>{d.name || d.localName || 'Unknown'}</Text>
              <Text style={styles.deviceId}>{d.id}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : hasDeviceOptions ? (
        <View style={styles.optionsSection}>
          <View style={styles.connectionOptions}>
            {bleAvailable && (
              <TouchableOpacity
                style={[styles.optionButton, styles.connectBtn]}
                onPress={onStartScan}
                activeOpacity={0.8}
                disabled={isScanning}
              >
                {isScanning ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Bluetooth</Text>
                )}
              </TouchableOpacity>
            )}
            {serialAvailable && onConnectSerial && (
              <TouchableOpacity
                style={[styles.optionButton, styles.serialBtn]}
                onPress={onConnectSerial}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>USB cable</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.simulatedLink}
            onPress={() => onConnect()}
            activeOpacity={0.8}
          >
            <Text style={styles.simulatedLinkText}>Or use simulated data</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.button, styles.connectBtn]}
          onPress={() => onConnect()}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Start stream (simulated)</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ccfbf1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 0,
    borderWidth: 0,
    borderColor: 'transparent',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  connected: {
    backgroundColor: '#22c55e',
  },
  disconnected: {
    backgroundColor: '#94a3b8',
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  modeBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  connectBtn: {
    backgroundColor: '#0d9488',
  },
  serialBtn: {
    backgroundColor: '#0f766e',
  },
  disconnectBtn: {
    backgroundColor: '#64748b',
  },
  simulatedLink: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  simulatedLinkText: {
    fontSize: 13,
    color: colors.primaryDark,
    fontWeight: '500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  optionsSection: {
    gap: 10,
  },
  connectionOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deviceSection: {
    gap: 8,
  },
  stopScanBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  stopScanText: {
    fontSize: 13,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  deviceItem: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  deviceName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  deviceId: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
