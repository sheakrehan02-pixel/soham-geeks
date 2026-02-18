/**
 * TrendsScreen – Live session visualization
 * Unique to MindLink: observe patterns in your physiological signals
 * Helps users understand their data without interpretation
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSensorData } from '../hooks/useSensorData';
import { subscribeToSessionHistory } from '../services/BluetoothService';
import { colors, spacing, radii } from '../theme';

const CHART_HEIGHT = 100;
const BAR_COUNT = 40;

export function TrendsScreen() {
  const { isConnected } = useSensorData();
  const [history, setHistory] = useState<{ emg: number; temperature: number; timestamp: number }[]>([]);

  useEffect(() => {
    return subscribeToSessionHistory(setHistory);
  }, []);

  const emgPoints = history.map((d) => d.emg).slice(-BAR_COUNT);
  const tempPoints = history.map((d) => d.temperature).slice(-BAR_COUNT);

  const minEmg = emgPoints.length > 0 ? Math.min(...emgPoints) : 0;
  const maxEmg = emgPoints.length > 0 ? Math.max(...emgPoints) : 100;
  const minTemp = tempPoints.length > 0 ? Math.min(...tempPoints) : 36;
  const maxTemp = tempPoints.length > 0 ? Math.max(...tempPoints) : 37;

  const rangeEmg = maxEmg - minEmg || 1;
  const rangeTemp = maxTemp - minTemp || 0.5;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Session trends</Text>
        <Text style={styles.cardSubtitle}>
          {isConnected
            ? 'Observe how your signals change over time'
            : 'Start streaming to see live trends'}
        </Text>

        {!isConnected ? (
          <View style={styles.placeholder}>
            <View style={styles.placeholderWave}>
              {[0.3, 0.5, 0.4, 0.6, 0.5, 0.7, 0.6, 0.5, 0.4, 0.6, 0.5].map((h, i) => (
                <View key={i} style={[styles.placeholderBar, { height: h * 24 }]} />
              ))}
            </View>
            <Text style={styles.placeholderText}>
              Connect your device and tap Start stream in Readings
            </Text>
          </View>
        ) : history.length < 2 ? (
          <View style={styles.placeholder}>
            <View style={styles.placeholderPulse}>
              <View style={styles.pulseDot} />
              <View style={[styles.pulseDot, styles.pulseDot2]} />
              <View style={[styles.pulseDot, styles.pulseDot3]} />
            </View>
            <Text style={styles.placeholderText}>Collecting data...</Text>
          </View>
        ) : (
          <>
            <View style={styles.chart}>
              <View style={styles.chartInner}>
                <Text style={styles.chartLabel}>EMG (µV)</Text>
                <View style={[styles.chartSvg, { height: CHART_HEIGHT }]}>
                  <View style={styles.barContainer}>
                    {emgPoints.map((v, i) => {
                      const h = ((v - minEmg) / rangeEmg) * (CHART_HEIGHT - 8) + 4;
                      return (
                        <View
                          key={i}
                          style={[
                            styles.bar,
                            { height: Math.max(4, h), backgroundColor: colors.primary },
                          ]}
                        />
                      );
                    })}
                  </View>
                </View>
                <View style={styles.chartLegend}>
                  <Text style={styles.legendText}>Min: {minEmg.toFixed(0)}</Text>
                  <Text style={styles.legendText}>Max: {maxEmg.toFixed(0)}</Text>
                </View>
              </View>
            </View>

            <View style={styles.chart}>
              <View style={styles.chartInner}>
                <Text style={styles.chartLabel}>Temperature (°C)</Text>
                <View style={[styles.chartSvg, { height: CHART_HEIGHT }]}>
                  <View style={styles.barContainer}>
                    {tempPoints.map((v, i) => {
                      const h = ((v - minTemp) / rangeTemp) * (CHART_HEIGHT - 8) + 4;
                      return (
                        <View
                          key={i}
                          style={[
                            styles.bar,
                            { height: Math.max(4, h), backgroundColor: colors.accentWarm },
                          ]}
                        />
                      );
                    })}
                  </View>
                </View>
                <View style={styles.chartLegend}>
                  <Text style={styles.legendText}>{minTemp.toFixed(1)} °C</Text>
                  <Text style={styles.legendText}>{maxTemp.toFixed(1)} °C</Text>
                </View>
              </View>
            </View>

            <Text style={styles.dataCount}>{history.length} readings in session</Text>
          </>
        )}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Why trends matter</Text>
        <Text style={styles.infoText}>
          Observing how your physiological signals change over time can help you
          understand patterns. MindLink displays these trends for your awareness—
          no analysis, no conclusions, just clarity.
        </Text>
      </View>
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    opacity: 0.9,
  },
  placeholder: {
    height: CHART_HEIGHT * 2 + 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderWave: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 32,
    gap: 4,
    marginBottom: spacing.lg,
  },
  placeholderBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    opacity: 0.4,
  },
  placeholderPulse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.lg,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    opacity: 0.5,
  },
  pulseDot2: { opacity: 0.7 },
  pulseDot3: { opacity: 0.9 },
  placeholderText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  chart: {
    marginBottom: spacing.lg,
  },
  chartInner: {
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  chartLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  chartSvg: {
    height: CHART_HEIGHT,
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: CHART_HEIGHT,
    gap: 2,
  },
  bar: {
    flex: 1,
    borderRadius: 2,
    minWidth: 4,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  legendText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  dataCount: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  infoCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
