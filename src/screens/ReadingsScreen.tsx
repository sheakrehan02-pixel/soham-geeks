/**
 * ReadingsScreen – Live EMG and temperature display
 * Real-time sensor visualization
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SensorDisplay } from '../components/SensorDisplay';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { useSensorData } from '../hooks/useSensorData';
import { colors, spacing } from '../theme';

export function ReadingsScreen() {
  const {
    data,
    isConnected,
    connect,
    connectSerial,
    disconnect,
    mode,
    bleAvailable,
    serialAvailable,
    devices,
    isScanning,
    startScan,
    stopScan,
  } = useSensorData();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.connectionCard}>
        <ConnectionStatus
          isConnected={isConnected}
          mode={mode}
          onConnect={connect}
          onConnectSerial={connectSerial}
          onDisconnect={disconnect}
          bleAvailable={bleAvailable}
          serialAvailable={serialAvailable}
          devices={devices}
          isScanning={isScanning}
          onStartScan={startScan}
          onStopScan={stopScan}
        />
      </View>

      <Text style={styles.sectionLabel}>Live readings</Text>
      <View style={styles.sensors}>
        <SensorDisplay
          label="EMG"
          value={data.emg}
          unit="µV"
          accentColor={colors.primary}
        />
        <SensorDisplay
          label="Temperature"
          value={data.temperature}
          unit="°C"
          accentColor="#f59e0b"
        />
      </View>

      <Text style={styles.footer}>
        Raw sensor values • Visualization only • No analysis stored
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  connectionCard: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  sensors: {
    gap: spacing.md,
  },
  footer: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
    opacity: 0.8,
  },
});
