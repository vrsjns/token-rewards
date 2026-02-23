import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Text } from '@/components/Themed';
import { getTokenBalance, getTokenSymbol } from '@/lib/token';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';

const REFRESH_INTERVAL_MS = 30_000;

export function TokenBalance({ address }: { address: string }) {
  const [balance, setBalance] = useState<string | null>(null);
  const [symbol, setSymbol] = useState('BNTKN');
  const [loading, setLoading] = useState(true);
  const { colors, shadows } = useThemeColors();

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        try {
          const [bal, sym] = await Promise.all([getTokenBalance(address), getTokenSymbol()]);
          if (active) {
            setBalance(bal);
            setSymbol(sym);
          }
        } catch (err) {
          console.error('TokenBalance fetch failed:', err);
          if (active) setBalance('--');
        } finally {
          if (active) setLoading(false);
        }
      }

      load();
      const interval = setInterval(load, REFRESH_INTERVAL_MS);

      return () => {
        active = false;
        clearInterval(interval);
      };
    }, [address]),
  );

  if (loading) {
    return <ActivityIndicator size="small" color={colors.accent.primary} />;
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text.secondary }]}>Token Balance</Text>
      <Text style={[styles.balance, { color: colors.accent.primary }, shadows.glow]}>
        {balance} {symbol}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: 'transparent',
  },
  label: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
  },
  balance: {
    fontSize: 28,
    fontWeight: '700',
  },
});
