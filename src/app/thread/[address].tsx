import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, ActivityIndicator, Pressable, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import SmsModule, { SmsMessage } from '@/modules/sms-module';
import { isFinancialSms, extractAmount } from '@/parser/classifier';
import { useSmsStore } from '@/store/sms-store';
import { formatMessageTimestamp } from '@/utils/date-utils';

const TypedFlashList = FlashList as any;

const AVATAR_COLORS = [
  '#3498DB', // Blue
  '#E74C3C', // Red
  '#2ECC71', // Green
  '#F1C40F', // Yellow
  '#9B59B6', // Purple
  '#1ABC9C', // Teal
  '#E67E22', // Orange
  '#34495E', // Navy
];

function getAvatarColor(sender: string): string {
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = sender.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export default function ThreadDetailScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const { address } = useLocalSearchParams<{ address: string }>();
  const { setReadOverride } = useSmsStore();

  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const avatarLetter =
    address
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'SM';
  const avatarBg = getAvatarColor(address);

  // Load all messages for this specific sender ID
  const fetchThreadMessages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await SmsModule.getMessages({
        limit: 100, // Fetch a larger batch for conversation view
        offset: 0,
        filters: {
          sender: address,
        },
      });

      // Sort chronologically (oldest at the top) for standard chat bubble presentation
      const chronological = [...response.messages].sort((a, b) => a.date - b.date);
      setMessages(chronological);
    } catch (err) {
      console.warn('[ThreadDetailScreen] Error loading thread:', err);
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    let active = true;
    const triggerFetch = async () => {
      // Defer execution slightly to avoid synchronous setState inside the effect hook execution
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      if (active) {
        fetchThreadMessages();
      }
    };
    triggerFetch();
    return () => {
      active = false;
    };
  }, [fetchThreadMessages]);

  // Synchronously update read state in local store overrides
  useEffect(() => {
    if (messages.length > 0) {
      messages.forEach(msg => {
        setReadOverride(msg.id, true);
      });
    }
  }, [messages, setReadOverride]);

  const renderItem = ({ item }: { item: SmsMessage }) => {
    const isFinancial = isFinancialSms(item.body);
    const amount = isFinancial ? extractAmount(item.body) : null;

    // Detect if statement generator keyword exists to style as Statement Pill
    const isStatement =
      item.body.toLowerCase().includes('statement generated') ||
      item.body.toLowerCase().includes('bill generated');

    return (
      <ThemedView style={styles.messageRow}>
        <ThemedView
          type="backgroundElement"
          style={[
            styles.bubble,
            { borderColor: scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' },
          ]}>
          <ThemedText style={[styles.bubbleText, { color: colors.text }]}>{item.body}</ThemedText>

          <ThemedView style={styles.metaRow}>
            {isFinancial && (
              <ThemedView
                style={[
                  styles.categoryBadge,
                  isStatement ? styles.statementBadge : styles.financialBadge,
                ]}>
                <ThemedText style={styles.badgeText}>
                  {isStatement ? 'STATEMENT SMS' : 'TRANSACTIONAL'}
                </ThemedText>
              </ThemedView>
            )}
            <ThemedText type="small" themeColor="textSecondary" style={styles.timestampText}>
              {formatMessageTimestamp(item.date)}
            </ThemedText>
          </ThemedView>

          {amount && (
            <ThemedView style={styles.amountPill}>
              <ThemedText style={styles.amountPillText}>AMOUNT EXTRACTED: {amount}</ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Premium Header */}
        <ThemedView style={[styles.header, { borderBottomColor: colors.backgroundElement }]}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ThemedText type="smallBold" style={[styles.backText, { color: colors.text }]}>
              ✕ Close
            </ThemedText>
          </Pressable>

          <ThemedView style={styles.headerInfo}>
            <ThemedView style={[styles.avatar, { backgroundColor: avatarBg }]}>
              <ThemedText style={styles.avatarText}>{avatarLetter}</ThemedText>
            </ThemedView>
            <ThemedView>
              <ThemedText type="smallBold" style={[styles.headerTitle, { color: colors.text }]}>
                {address}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Financial Sender Agent
              </ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Conversation Message Virtualized Feed */}
        <ThemedView style={styles.feedContainer}>
          {loading ? (
            <ThemedView style={styles.centerLoader}>
              <ActivityIndicator size="large" color={colors.text} />
            </ThemedView>
          ) : (
            <TypedFlashList
              data={messages}
              renderItem={renderItem}
              estimatedItemSize={120}
              keyExtractor={(item: any) => item.id}
              contentContainerStyle={styles.listContent}
            />
          )}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    gap: Spacing.four,
  },
  backButton: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.one,
  },
  backText: {
    fontSize: 13,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  feedContainer: {
    flex: 1,
  },
  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: Spacing.three,
  },
  messageRow: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: Spacing.three,
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderWidth: 1,
    gap: Spacing.two,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.one,
    gap: Spacing.two,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.one,
  },
  financialBadge: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
  },
  statementBadge: {
    backgroundColor: 'rgba(155, 89, 182, 0.1)',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#3498DB',
    letterSpacing: 0.5,
  },
  timestampText: {
    fontSize: 11,
  },
  amountPill: {
    backgroundColor: 'rgba(46, 204, 113, 0.12)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.one,
    marginTop: Spacing.one,
  },
  amountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2ECC71',
    textAlign: 'center',
  },
});
