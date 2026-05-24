import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Pressable,
  useColorScheme,
  Platform,
} from 'react-native';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import SmsModule, {
  SmsMessage,
  checkSmsPermission,
  requestSmsPermission,
} from '@/modules/sms-module';
import { isFinancialSms, extractAmount } from '@/parser/classifier';
import { useSmsStore } from '@/store/sms-store';
import { getRelativeDateGroup, formatMessageTimestamp } from '@/utils/date-utils';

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

interface Thread {
  id: string; // ID of the latest message
  address: string; // Bank/Sender ID
  latestMessage: SmsMessage;
  isRead: boolean;
  messagesCount: number;
}

type ListItem =
  | { type: 'header'; id: string; label: string }
  | { type: 'thread'; id: string; thread: Thread };

export default function InboxScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  // Zustand State Binding
  const { archivedThreads, readOverrides, archiveThread, toggleReadOverride } = useSmsStore();

  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);

  // Filter States
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [financialOnly, setFinancialOnly] = useState(false);

  const [hasPermission, setHasPermission] = useState<boolean | null>(
    Platform.OS !== 'android' ? true : null,
  );

  // Check initial permission status on mount
  useEffect(() => {
    if (Platform.OS === 'android') {
      checkSmsPermission().then(granted => {
        setHasPermission(granted);
      });
    }
  }, []);

  const handleGrantPermission = async () => {
    const granted = await requestSmsPermission();
    setHasPermission(granted);
    if (granted) {
      loadData(true);
    }
  };

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchInput]);

  const loadData = useCallback(
    async (reset = false) => {
      try {
        if (reset) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const currentOffset = reset ? 0 : nextOffset;
        const response = await SmsModule.getMessages({
          limit: 30,
          offset: currentOffset,
          filters: {
            textContains: searchQuery || undefined,
            financialOnly: financialOnly || undefined,
          },
        });

        // Safe filter for financial messages on mock database fallbacks
        let fetched = response.messages;
        if (financialOnly) {
          fetched = fetched.filter(msg => isFinancialSms(msg.body));
        }

        if (reset) {
          setMessages(fetched);
        } else {
          setMessages(prev => [...prev, ...fetched]);
        }

        setHasMore(response.hasMore);
        setNextOffset(response.nextOffset);
      } catch (err) {
        console.warn('[InboxScreen] Error loading messages:', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [nextOffset, searchQuery, financialOnly],
  );

  // Fetch initial data or when search criteria changes (lint error resolved)
  useEffect(() => {
    let active = true;
    const triggerLoad = async () => {
      // Defer execution slightly to avoid synchronous setState inside the effect hook execution
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      if (active) {
        loadData(true);
      }
    };
    triggerLoad();
    return () => {
      active = false;
    };
  }, [searchQuery, financialOnly, loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData(true);
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore && !loading) {
      loadData(false);
    }
  };

  // Group messages dynamically into unique thread conversations
  const threads = useMemo(() => {
    const map: Record<string, SmsMessage[]> = {};
    messages.forEach(msg => {
      // Exclude archived threads
      if (archivedThreads.includes(msg.address)) return;
      if (!map[msg.address]) {
        map[msg.address] = [];
      }
      map[msg.address].push(msg);
    });

    const threadList: Thread[] = Object.keys(map).map(address => {
      const threadMsgs = map[address];
      // Sort so the latest message is first
      threadMsgs.sort((a, b) => b.date - a.date);
      const latestMsg = threadMsgs[0];

      // Prioritize local read override status
      const overrideRead = readOverrides[latestMsg.id];
      const isRead = overrideRead !== undefined ? overrideRead : latestMsg.read;

      return {
        id: latestMsg.id,
        address,
        latestMessage: latestMsg,
        isRead,
        messagesCount: threadMsgs.length,
      };
    });

    // Sort threads by the latest message's date descending
    threadList.sort((a, b) => b.latestMessage.date - a.latestMessage.date);
    return threadList;
  }, [messages, archivedThreads, readOverrides]);

  // Map threads to layout structures with relative date headers
  const listData = useMemo(() => {
    const items: ListItem[] = [];
    let lastGroup = '';

    threads.forEach(t => {
      const group = getRelativeDateGroup(t.latestMessage.date);
      if (group !== lastGroup) {
        items.push({
          type: 'header',
          id: `header-${group}`,
          label: group,
        });
        lastGroup = group;
      }
      items.push({
        type: 'thread',
        id: t.id,
        thread: t,
      });
    });

    return items;
  }, [threads]);

  const getItemType = (item: ListItem) => {
    return item.type;
  };

  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === 'header') {
      return (
        <ThemedView style={styles.headerRow}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {item.label.toUpperCase()}
          </ThemedText>
        </ThemedView>
      );
    }

    const { thread } = item;
    const { latestMessage: message } = thread;
    const isFinancial = isFinancialSms(message.body);
    const amount = isFinancial ? extractAmount(message.body) : null;
    const avatarLetter =
      message.address
        .replace(/[^a-zA-Z]/g, '')
        .slice(0, 2)
        .toUpperCase() || 'SM';
    const avatarBg = getAvatarColor(message.address);

    const renderLeftActions = () => (
      <ThemedView style={styles.leftAction}>
        <ThemedText style={styles.actionText}>Archive</ThemedText>
      </ThemedView>
    );

    const renderRightActions = () => (
      <ThemedView style={styles.rightAction}>
        <ThemedText style={styles.actionText}>
          {thread.isRead ? 'Mark Unread' : 'Mark Read'}
        </ThemedText>
      </ThemedView>
    );

    return (
      <Swipeable
        renderLeftActions={renderLeftActions}
        renderRightActions={renderRightActions}
        onSwipeableOpen={(direction, swipeable) => {
          if (direction === 'left') {
            archiveThread(thread.address);
          } else if (direction === 'right') {
            toggleReadOverride(message.id, message.read);
            swipeable.close();
          }
        }}>
        <Pressable
          onPress={() => router.push(`/thread/${thread.address}` as any)}
          style={({ pressed }) => [
            styles.threadPressable,
            pressed ? { backgroundColor: colors.backgroundSelected } : null,
          ]}>
          <ThemedView style={styles.threadRowContent}>
            <ThemedView style={[styles.avatar, { backgroundColor: avatarBg }]}>
              <ThemedText style={styles.avatarText}>{avatarLetter}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.threadContent}>
              <ThemedView style={styles.threadHeader}>
                <ThemedText
                  style={[
                    styles.senderName,
                    { color: colors.text },
                    !thread.isRead ? styles.unreadText : null,
                  ]}>
                  {message.address}
                </ThemedText>
                <ThemedView style={styles.dateAndDot}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {formatMessageTimestamp(message.date)}
                  </ThemedText>
                  {!thread.isRead && <ThemedView style={styles.unreadDot} />}
                </ThemedView>
              </ThemedView>
              <ThemedText
                numberOfLines={2}
                style={[
                  styles.messageSnippet,
                  { color: colors.textSecondary },
                  !thread.isRead ? { fontWeight: '700', color: colors.text } : null,
                ]}>
                {message.body}
              </ThemedText>
            </ThemedView>
            {amount && (
              <ThemedView style={styles.amountContainer}>
                <ThemedText style={[styles.amountText, { color: colors.text }]}>
                  {amount}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>
        </Pressable>
      </Swipeable>
    );
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <ThemedView style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.text} />
      </ThemedView>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText type="smallBold" style={[styles.emptyTitle, { color: colors.text }]}>
          No messages found
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.emptySubtitle}>
          {financialOnly
            ? "We couldn't find any transactional or statement records in your SMS inbox."
            : 'No SMS records match your search criteria.'}
        </ThemedText>
      </ThemedView>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedView style={styles.header}>
            <ThemedText type="title">Inbox</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Local financial messages & intelligence
            </ThemedText>
          </ThemedView>

          {hasPermission === false && Platform.OS === 'android' && (
            <ThemedView style={styles.permissionBanner}>
              <ThemedView style={styles.permissionTextContainer}>
                <ThemedText style={styles.permissionTitle}>Demo Mode Enabled</ThemedText>
                <ThemedText style={[styles.permissionSubtitle, { color: colors.textSecondary }]}>
                  CredSense needs SMS permission to organize your bank alerts and cards locally.
                </ThemedText>
              </ThemedView>
              <Pressable onPress={handleGrantPermission} style={styles.permissionButton}>
                <ThemedText style={styles.permissionButtonText}>Grant Access</ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {/* Dynamic Search & Filters Row */}
          <ThemedView style={styles.topContainer}>
            <ThemedView type="backgroundElement" style={styles.searchBar}>
              <TextInput
                value={searchInput}
                onChangeText={setSearchInput}
                placeholder="Search by sender or text..."
                placeholderTextColor={colors.textSecondary}
                style={[styles.searchInput, { color: colors.text }]}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {searchInput.length > 0 && (
                <Pressable onPress={() => setSearchInput('')} style={styles.clearButton}>
                  <ThemedText type="smallBold" themeColor="textSecondary">
                    ✕
                  </ThemedText>
                </Pressable>
              )}
            </ThemedView>

            <ThemedView style={styles.filterContainer}>
              <Pressable
                onPress={() => setFinancialOnly(false)}
                style={[
                  styles.filterPill,
                  !financialOnly
                    ? { backgroundColor: colors.backgroundSelected }
                    : { backgroundColor: colors.backgroundElement },
                ]}>
                <ThemedText
                  style={[
                    styles.pillText,
                    { color: !financialOnly ? colors.text : colors.textSecondary },
                    !financialOnly ? styles.activePillText : null,
                  ]}>
                  All SMS
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setFinancialOnly(true)}
                style={[
                  styles.filterPill,
                  financialOnly
                    ? { backgroundColor: colors.backgroundSelected }
                    : { backgroundColor: colors.backgroundElement },
                ]}>
                <ThemedText
                  style={[
                    styles.pillText,
                    { color: financialOnly ? colors.text : colors.textSecondary },
                    financialOnly ? styles.activePillText : null,
                  ]}>
                  Financial Only
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>

          {/* Dynamic Paginated Message Feed */}
          <ThemedView style={styles.listContainer}>
            {loading && messages.length === 0 ? (
              <ThemedView style={styles.centerLoader}>
                <ActivityIndicator size="large" color={colors.text} />
              </ThemedView>
            ) : (
              <TypedFlashList
                data={listData}
                renderItem={renderItem}
                getItemType={getItemType}
                estimatedItemSize={80}
                keyExtractor={(item: any) => item.id}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.4}
                onRefresh={handleRefresh}
                refreshing={refreshing}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmpty}
                ItemSeparatorComponent={() => (
                  <ThemedView
                    style={[styles.separator, { backgroundColor: colors.backgroundElement }]}
                  />
                )}
              />
            )}
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    </GestureHandlerRootView>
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
    paddingTop: Spacing.two,
    paddingBottom: Spacing.one,
    gap: Spacing.half,
  },
  topContainer: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    padding: 0,
  },
  clearButton: {
    padding: Spacing.one,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  filterPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.three,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activePillText: {
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
  },
  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  headerRow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginTop: Spacing.one,
  },
  threadPressable: {
    width: '100%',
  },
  threadRowContent: {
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
    color: '#fff',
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
    fontSize: 15,
    fontWeight: '700',
  },
  unreadText: {
    fontWeight: '800',
  },
  dateAndDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3498DB',
  },
  messageSnippet: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  amountContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.one,
  },
  amountText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2ECC71',
  },
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: 'rgba(52, 152, 219, 0.2)',
    backgroundColor: 'rgba(52, 152, 219, 0.08)',
    gap: Spacing.three,
  },
  permissionTextContainer: {
    flex: 1,
    gap: Spacing.half,
  },
  permissionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3498DB',
  },
  permissionSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '500',
  },
  permissionButton: {
    backgroundColor: '#3498DB',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.one,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.six,
    marginTop: Spacing.six,
    gap: Spacing.two,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  separator: {
    height: 1,
    marginHorizontal: Spacing.three,
  },
  leftAction: {
    backgroundColor: '#2ECC71',
    justifyContent: 'center',
    flex: 1,
    paddingLeft: Spacing.four,
  },
  rightAction: {
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'flex-end',
    flex: 1,
    paddingRight: Spacing.four,
  },
  actionText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
});
