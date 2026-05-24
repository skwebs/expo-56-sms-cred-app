import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from 'react-native';

interface TransactionMock {
  id: string;
  merchant: string;
  category: string;
  amount: string;
  date: string;
  cardLastFour: string;
  type: 'debit' | 'credit';
}

const MOCK_TRANSACTIONS: TransactionMock[] = [
  {
    id: '1',
    merchant: 'Starbucks Coffee',
    category: 'Dining',
    amount: '- ₹520.00',
    date: 'Yesterday, 4:15 PM',
    cardLastFour: '5678',
    type: 'debit',
  },
  {
    id: '2',
    merchant: 'Amazon India',
    category: 'Shopping',
    amount: '- ₹1,499.00',
    date: 'May 22, 11:30 AM',
    cardLastFour: '1234',
    type: 'debit',
  },
  {
    id: '3',
    merchant: 'CRED Reward Refund',
    category: 'Refund',
    amount: '+ ₹150.00',
    date: 'May 20, 2:10 PM',
    cardLastFour: '1234',
    type: 'credit',
  },
  {
    id: '4',
    merchant: 'Uber Rides',
    category: 'Travel',
    amount: '- ₹340.00',
    date: 'May 18, 8:45 AM',
    cardLastFour: '5678',
    type: 'debit',
  },
];

export default function TransactionsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const renderItem = ({ item }: { item: TransactionMock }) => {
    const isCredit = item.type === 'credit';

    return (
      <ThemedView style={styles.row}>
        <ThemedView type="backgroundElement" style={styles.iconContainer}>
          <ThemedText style={{ color: colors.text, fontWeight: '700' }}>
            {item.category.slice(0, 1)}
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.textContainer}>
          <ThemedText style={[styles.merchantText, { color: colors.text }]}>
            {item.merchant}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {item.date} • Card ending {item.cardLastFour}
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.amountContainer}>
          <ThemedText style={[styles.amountText, { color: isCredit ? '#2ECC71' : colors.text }]}>
            {item.amount}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {item.category}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Transactions</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Unified card ledger extracted from SMS
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.listContainer}>
          <FlashList
            data={MOCK_TRANSACTIONS}
            renderItem={renderItem}
            ItemSeparatorComponent={() => (
              <ThemedView
                style={[styles.separator, { backgroundColor: colors.backgroundElement }]}
              />
            )}
          />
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
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.half,
  },
  listContainer: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: Spacing.half,
  },
  merchantText: {
    fontSize: 15,
    fontWeight: '600',
  },
  amountContainer: {
    alignItems: 'flex-end',
    gap: Spacing.half,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    marginHorizontal: Spacing.three,
  },
});
