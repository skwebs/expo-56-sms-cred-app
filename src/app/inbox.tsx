import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from 'react-native';

interface SmsThreadMock {
  id: string;
  sender: string;
  lastMessage: string;
  timestamp: string;
  isFinancial: boolean;
  amount?: string;
  unread: boolean;
}

const MOCK_THREADS: SmsThreadMock[] = [
  {
    id: '1',
    sender: 'HDFCBK',
    lastMessage:
      'Statement generated for credit card XX1234. Total Due: INR 24,500.00. Due Date: 12-06-2026.',
    timestamp: '10:30 AM',
    isFinancial: true,
    amount: '₹24,500',
    unread: true,
  },
  {
    id: '2',
    sender: 'SBIINB',
    lastMessage: 'Your transaction at Starbucks for Rs. 520.00 using SBI Card was successful.',
    timestamp: 'Yesterday',
    isFinancial: true,
    amount: '₹520',
    unread: false,
  },
  {
    id: '3',
    sender: 'ICICIB',
    lastMessage:
      'OTP for online transaction of Rs 10,000 on ICICI Bank card ending 4321 is 872910.',
    timestamp: 'May 20',
    isFinancial: true,
    amount: '₹10,000',
    unread: false,
  },
  {
    id: '4',
    sender: 'GoogleMsgs',
    lastMessage: 'Welcome to your local secure CredSense SMS Financial Inbox!',
    timestamp: 'May 18',
    isFinancial: false,
    unread: false,
  },
];

export default function InboxScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const renderItem = ({ item }: { item: SmsThreadMock }) => {
    const avatarLetter = item.sender.slice(0, 2).toUpperCase();
    const isUnread = item.unread;

    return (
      <ThemedView style={styles.threadRow}>
        <ThemedView
          type="backgroundElement"
          style={[
            styles.avatar,
            { backgroundColor: isUnread ? colors.backgroundSelected : colors.backgroundElement },
          ]}>
          <ThemedText style={[styles.avatarText, { color: colors.text }]}>
            {avatarLetter}
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.threadContent}>
          <ThemedView style={styles.threadHeader}>
            <ThemedText
              style={[
                styles.senderName,
                { color: colors.text, fontWeight: isUnread ? '700' : '500' },
              ]}>
              {item.sender}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {item.timestamp}
            </ThemedText>
          </ThemedView>
          <ThemedText
            numberOfLines={2}
            style={[
              styles.messageSnippet,
              { color: isUnread ? colors.text : colors.textSecondary },
            ]}>
            {item.lastMessage}
          </ThemedText>
        </ThemedView>
        {item.amount && (
          <ThemedView style={styles.amountContainer}>
            <ThemedText
              style={[styles.amountText, { color: isUnread ? colors.text : colors.textSecondary }]}>
              {item.amount}
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Inbox</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Local financial messages & intelligence
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.listContainer}>
          <FlashList
            data={MOCK_THREADS}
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
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  threadContent: {
    flex: 1,
    gap: Spacing.half,
  },
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  senderName: {
    fontSize: 16,
  },
  messageSnippet: {
    fontSize: 14,
    lineHeight: 18,
  },
  amountContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    marginHorizontal: Spacing.three,
  },
});
