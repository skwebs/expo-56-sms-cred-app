import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export default function InsightsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Insights</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Spending intelligence and payment cycle monitors
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.grid}>
          {/* Card: Total Outstanding across cards */}
          <ThemedView type="backgroundElement" style={styles.statCard}>
            <ThemedText type="small" themeColor="textSecondary">
              TOTAL OUTSTANDING
            </ThemedText>
            <ThemedText style={[styles.statValue, { color: colors.text }]}>₹36,900.00</ThemedText>
            <ThemedText type="small" style={{ color: '#E74C3C', fontWeight: '600' }}>
              2 cards outstanding
            </ThemedText>
          </ThemedView>

          {/* Card: Upcoming Due Alert */}
          <ThemedView type="backgroundElement" style={styles.statCard}>
            <ThemedText type="small" themeColor="textSecondary">
              UPCOMING DUE DEADLINE
            </ThemedText>
            <ThemedText style={[styles.statValue, { color: '#E74C3C' }]}>5 Days</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              SBI Card due on May 29, 2026
            </ThemedText>
          </ThemedView>

          {/* Spent Categorization mockup */}
          <ThemedView type="backgroundElement" style={[styles.statCard, { width: '100%' }]}>
            <ThemedText type="small" themeColor="textSecondary">
              SPENDING VELOCITY (MAY 2026)
            </ThemedText>

            <ThemedView style={styles.progressRow}>
              <ThemedView style={styles.labelRow}>
                <ThemedText style={{ color: colors.text }}>Shopping</ThemedText>
                <ThemedText style={{ color: colors.text, fontWeight: '700' }}>₹1,499.00</ThemedText>
              </ThemedView>
              <ThemedView
                style={[styles.progressBarBg, { backgroundColor: colors.backgroundSelected }]}>
                <ThemedView
                  style={[styles.progressBarFill, { width: '60%', backgroundColor: '#3498DB' }]}
                />
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.progressRow}>
              <ThemedView style={styles.labelRow}>
                <ThemedText style={{ color: colors.text }}>Dining</ThemedText>
                <ThemedText style={{ color: colors.text, fontWeight: '700' }}>₹520.00</ThemedText>
              </ThemedView>
              <ThemedView
                style={[styles.progressBarBg, { backgroundColor: colors.backgroundSelected }]}>
                <ThemedView
                  style={[styles.progressBarFill, { width: '25%', backgroundColor: '#2ECC71' }]}
                />
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.progressRow}>
              <ThemedView style={styles.labelRow}>
                <ThemedText style={{ color: colors.text }}>Travel</ThemedText>
                <ThemedText style={{ color: colors.text, fontWeight: '700' }}>₹340.00</ThemedText>
              </ThemedView>
              <ThemedView
                style={[styles.progressBarBg, { backgroundColor: colors.backgroundSelected }]}>
                <ThemedView
                  style={[styles.progressBarFill, { width: '15%', backgroundColor: '#F1C40F' }]}
                />
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingBottom: Spacing.four,
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.half,
  },
  grid: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  statCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  progressRow: {
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
});
