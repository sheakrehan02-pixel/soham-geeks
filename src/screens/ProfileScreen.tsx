/**
 * ProfileScreen – Session stats and wellness overview
 * No personal data stored; session-only metrics
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSensorData } from '../hooks/useSensorData';
import { getSessionDuration, getSessionHistory } from '../services/BluetoothService';
import { colors, spacing, radii } from '../theme';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function ProfileScreen() {
  const { data, isConnected } = useSensorData();
  const [sessionDuration, setSessionDuration] = React.useState(0);

  React.useEffect(() => {
    if (!isConnected) {
      setSessionDuration(0);
      return;
    }
    const interval = setInterval(() => {
      setSessionDuration(getSessionDuration());
    }, 1000);
    return () => clearInterval(interval);
  }, [isConnected]);

  const history = getSessionHistory();
  const avgEmg = history.length > 0
    ? history.reduce((s, d) => s + d.emg, 0) / history.length
    : 0;
  const avgTemp = history.length > 0
    ? history.reduce((s, d) => s + d.temperature, 0) / history.length
    : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Session status</Text>
        <View style={styles.statusRow}>
          <View style={[styles.dot, isConnected && styles.dotActive]} />
          <Text style={styles.statusText}>
            {isConnected ? 'Streaming' : 'Ready to connect'}
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatDuration(sessionDuration)}</Text>
          <Text style={styles.statLabel}>Session duration</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{history.length}</Text>
          <Text style={styles.statLabel}>Readings</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Current session averages</Text>
        <View style={styles.avgRow}>
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{avgEmg.toFixed(1)}</Text>
            <Text style={styles.avgUnit}>µV EMG</Text>
          </View>
          <View style={styles.avgDivider} />
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{avgTemp.toFixed(1)}</Text>
            <Text style={styles.avgUnit}>°C</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Latest readings</Text>
        <View style={styles.latestRow}>
          <View style={styles.latestItem}>
            <Text style={styles.latestLabel}>EMG</Text>
            <Text style={styles.latestValue}>{data.emg.toFixed(2)} µV</Text>
          </View>
          <View style={styles.latestItem}>
            <Text style={styles.latestLabel}>Temperature</Text>
            <Text style={styles.latestValue}>{data.temperature.toFixed(2)} °C</Text>
          </View>
        </View>
      </View>

      <Text style={styles.footer}>
        Data shown is for this session only • Not stored or transmitted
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.md,
    opacity: 0.9,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.muted,
    marginRight: spacing.sm,
  },
  dotActive: {
    backgroundColor: colors.success,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  avgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  avgItem: {
    alignItems: 'center',
  },
  avgValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  avgUnit: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  avgDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.surfaceElevated,
  },
  latestRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  latestItem: {
    flex: 1,
  },
  latestLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  latestValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  footer: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
    opacity: 0.8,
  },
});
