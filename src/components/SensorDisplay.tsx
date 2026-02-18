/**
 * SensorDisplay - UI component for displaying raw sensor values.
 * Displays only. Does not manipulate, filter, or interpret data.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../theme';

interface SensorDisplayProps {
  label: string;
  value: number;
  unit: string;
  accentColor?: string;
}

export function SensorDisplay({ label, value, unit, accentColor = colors.primary }: SensorDisplayProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.valueRow, { borderLeftColor: accentColor }]}>
        <Text style={styles.value}>{value.toFixed(2)}</Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 20,
    marginVertical: 4,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    borderLeftWidth: 4,
    paddingLeft: 12,
  },
  value: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
  },
  unit: {
    fontSize: 16,
    color: colors.textSecondary,
    marginLeft: 8,
    fontWeight: '500',
  },
});
