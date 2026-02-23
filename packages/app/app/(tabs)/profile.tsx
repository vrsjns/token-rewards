import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useAppKit, useAccount } from '@reown/appkit-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Text } from '@/components/Themed';
import { TokenBalance } from '@/components/TokenBalance';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GradientButton';
import { useThemeColors, type ThemeMode } from '@/config/ThemeContext';
import { useAuth } from '@/config/AuthContext';
import { theme } from '@/constants/theme';

const CHAIN_NAMES: Record<string, string> = {
  '11155111': 'Sepolia',
  '1': 'Ethereum',
};

const THEME_OPTIONS: { label: string; value: ThemeMode }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

function Avatar({ address }: { address: string }) {
  const { gradients } = useThemeColors();
  const label = address.slice(0, 2) + address.slice(-2);
  return (
    <LinearGradient
      colors={[...gradients.primary]}
      style={styles.avatar}
    >
      <Text style={styles.avatarText}>{label}</Text>
    </LinearGradient>
  );
}

export default function ProfileScreen() {
  const { disconnect } = useAppKit();
  const { address, chainId } = useAccount();
  const { signOut } = useAuth();
  const { colors, mode, setMode } = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();

  const chainName = chainId ? (CHAIN_NAMES[String(chainId)] ?? `Chain ${chainId}`) : '--';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + theme.spacing.lg }]}
    >
      {address && (
        <Animated.View entering={FadeInUp.duration(400)} style={styles.avatarWrapper}>
          <Avatar address={address} />
        </Animated.View>
      )}

      <Animated.View entering={FadeInUp.delay(100).duration(400)}>
        <GlassCard style={styles.card}>
          <Text style={[styles.label, { color: colors.text.secondary }]}>Wallet Address</Text>
          <Text style={[styles.address, { color: colors.text.primary }]}>
            {address ?? 'Not connected'}
          </Text>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(200).duration(400)}>
        <GlassCard style={styles.card}>
          <Text style={[styles.label, { color: colors.text.secondary }]}>Network</Text>
          <Text style={[styles.value, { color: colors.text.primary }]}>{chainName}</Text>
        </GlassCard>
      </Animated.View>

      {address && (
        <Animated.View entering={FadeInUp.delay(300).duration(400)}>
          <GlassCard style={styles.card}>
            <TokenBalance address={address} />
          </GlassCard>
        </Animated.View>
      )}

      <Animated.View entering={FadeInUp.delay(400).duration(400)}>
        <GlassCard style={styles.card}>
          <Text style={[styles.label, { color: colors.text.secondary }]}>Appearance</Text>
          <View style={styles.toggleRow}>
            {THEME_OPTIONS.map((opt) => {
              const selected = mode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setMode(opt.value)}
                  style={[
                    styles.toggleButton,
                    selected && { backgroundColor: colors.accent.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      { color: selected ? '#ffffff' : colors.text.secondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(500).duration(400)} style={styles.disconnectWrapper}>
        <GradientButton
          title="Disconnect Wallet"
          onPress={async () => { await signOut(); disconnect(); }}
          variant="error"
        />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...theme.typography.bodyBold,
    color: '#ffffff',
    textTransform: 'uppercase',
    fontFamily: 'SpaceMono',
  },
  card: {
    marginBottom: theme.spacing.md,
  },
  label: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
  },
  address: {
    ...theme.typography.small,
    fontFamily: 'SpaceMono',
  },
  value: {
    ...theme.typography.body,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
  },
  toggleText: {
    ...theme.typography.small,
    fontWeight: '600',
  },
  disconnectWrapper: {
    marginTop: theme.spacing.xl,
  },
});
