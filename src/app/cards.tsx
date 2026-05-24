import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export default function CardsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Cards</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            CRED-style statement tracking & card stacks
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.cardsScrollContainer}>
          {/* Card Stack Wrapper */}
          <ThemedView style={styles.cardStack}>
            {/* Card 1: HDFC Bank Card */}
            <ThemedView style={[styles.card, styles.cardOne, { backgroundColor: '#1A365D' }]}>
              <ThemedView style={styles.cardHeader}>
                <ThemedText style={styles.cardBrand}>HDFC BANK</ThemedText>
                <ThemedText style={styles.cardType}>REGALIA</ThemedText>
              </ThemedView>
              <ThemedView style={styles.cardBody}>
                <ThemedText style={styles.cardNumber}>•••• •••• •••• 1234</ThemedText>
                <ThemedView style={styles.duesContainer}>
                  <ThemedText style={styles.dueLabel}>TOTAL DUE</ThemedText>
                  <ThemedText style={styles.dueAmount}>₹24,500.00</ThemedText>
                </ThemedView>
              </ThemedView>
              <ThemedView style={styles.cardFooter}>
                <ThemedText style={styles.statementSource}>Source: STATEMENT SMS</ThemedText>
                <ThemedText style={styles.dueDate}>DUE IN 18 DAYS</ThemedText>
              </ThemedView>
            </ThemedView>

            {/* Card 2: SBI Card (Overlap via style) */}
            <ThemedView style={[styles.card, styles.cardTwo, { backgroundColor: '#7B341E' }]}>
              <ThemedView style={styles.cardHeader}>
                <ThemedText style={styles.cardBrand}>SBI CARD</ThemedText>
                <ThemedText style={styles.cardType}>AURUM</ThemedText>
              </ThemedView>
              <ThemedView style={styles.cardBody}>
                <ThemedText style={styles.cardNumber}>•••• •••• •••• 5678</ThemedText>
                <ThemedView style={styles.duesContainer}>
                  <ThemedText style={styles.dueLabel}>TOTAL DUE</ThemedText>
                  <ThemedText style={styles.dueAmount}>₹12,400.00</ThemedText>
                </ThemedView>
              </ThemedView>
              <ThemedView style={styles.cardFooter}>
                <ThemedText style={styles.statementSource}>Source: DUE REMINDER SMS</ThemedText>
                <ThemedText style={styles.dueDate}>DUE IN 5 DAYS</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.infoBox}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Source of Truth Enforced:
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Card details are strictly parsed from official SMS statements. Transaction messages are
            only used for analytics.
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.half,
  },
  cardsScrollContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  cardStack: {
    width: '100%',
    height: 380,
    alignItems: 'center',
    position: 'relative',
  },
  card: {
    width: '100%',
    height: 200,
    borderRadius: Spacing.three,
    padding: Spacing.four,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
    position: 'absolute',
  },
  cardOne: {
    top: 0,
    zIndex: 1,
    transform: [{ scale: 0.92 }],
    opacity: 0.8,
  },
  cardTwo: {
    top: 90,
    zIndex: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardBrand: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  cardType: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
  },
  cardBody: {
    gap: Spacing.two,
  },
  cardNumber: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    letterSpacing: 2,
  },
  duesContainer: {
    gap: Spacing.half,
  },
  dueLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  dueAmount: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: Spacing.two,
  },
  statementSource: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
  },
  dueDate: {
    color: '#FF6B6B',
    fontSize: 10,
    fontWeight: '700',
  },
  infoBox: {
    margin: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.half,
  },
});
