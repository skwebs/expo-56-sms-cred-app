import React from 'react';
import { StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export default function MoreScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const renderMenuItem = (title: string, subtitle: string, badge?: string) => {
    return (
      <Pressable style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
        <ThemedView style={styles.menuLeft}>
          <ThemedText style={[styles.menuTitle, { color: colors.text }]}>{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.menuRight}>
          {badge && (
            <ThemedView style={styles.badge}>
              <ThemedText style={styles.badgeText}>{badge}</ThemedText>
            </ThemedView>
          )}
          <ThemedText style={{ color: colors.textSecondary }}>➔</ThemedText>
        </ThemedView>
      </Pressable>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">More</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Configurations, diagnostics, and backing pipelines
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionHeader}>
            FINANCIAL ACCOUNTS
          </ThemedText>
          {renderMenuItem(
            'Bank Profiles',
            'View banks detected from transactional logs',
            '2 Active',
          )}
          {renderMenuItem('Credit Cards Ledger', 'Configure total credit limits & stacks')}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionHeader}>
            DIAGNOSTICS & TOOLS
          </ThemedText>
          {renderMenuItem(
            'Parser Rules',
            'Diagnostic view matching bank-specific extractors',
            '2 Registry',
          )}
          {renderMenuItem('Category Manager', 'Edit default spending category allocations')}
          {renderMenuItem(
            'Developer Tools',
            'Clean local SQLite cache, simulate statement triggers',
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionHeader}>
            SYSTEM & PRIVACY
          </ThemedText>
          {renderMenuItem('Import/Export Backup', 'Local encrypted JSON database download')}
          {renderMenuItem('Privacy Settings', 'Enforced SecureStore token encryption')}
        </ThemedView>

        <ThemedView style={styles.footer}>
          <ThemedText type="small" themeColor="textSecondary">
            CredSense v0.1.0 • Offline-First Sandbox
          </ThemedText>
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
    paddingBottom: Spacing.five,
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.half,
  },
  section: {
    marginTop: Spacing.four,
  },
  sectionHeader: {
    paddingHorizontal: Spacing.three,
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: Spacing.one,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  menuLeft: {
    gap: Spacing.half,
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  badge: {
    backgroundColor: '#3498DB',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.two,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.six,
  },
});
