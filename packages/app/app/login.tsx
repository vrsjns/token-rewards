import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAppKit, useAccount } from '@reown/appkit-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Text } from '@/components/Themed';
import { GradientButton } from '@/components/GradientButton';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';
import { clearStaleWalletConnectSessions } from '@/config/appkit';
import { useAuth } from '@/config/AuthContext';

export default function LoginScreen() {
  const { open } = useAppKit();
  const { isConnected } = useAccount();
  const { isAuthenticated, isSigningIn, signInError, signIn } = useAuth();
  const { colors } = useThemeColors();
  const [connecting, setConnecting] = useState(false);

  // Only auto sign-in after user-initiated connect (not restored sessions)
  const connectInitiated = useRef(false);
  useEffect(() => {
    if (connectInitiated.current && isConnected && !isAuthenticated && !isSigningIn) {
      connectInitiated.current = false;
      signIn();
    }
  }, [isConnected, isAuthenticated, isSigningIn, signIn]);

  if (isConnected && isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  if (isConnected && isSigningIn) {
    return (
      <LinearGradient
        colors={[colors.background, colors.surface, colors.background]}
        style={styles.container}
      >
        <View style={styles.content}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
          <Text style={[styles.subtitle, { color: colors.text.secondary, marginTop: theme.spacing.lg }]}>
            Signing in — please approve in your wallet...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  if (isConnected && signInError) {
    return (
      <LinearGradient
        colors={[colors.background, colors.surface, colors.background]}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={[styles.subtitle, { color: colors.error }]}>
            {signInError}
          </Text>
          <View style={styles.buttonWrapper}>
            <GradientButton title="Retry Sign In" onPress={signIn} />
          </View>
        </View>
      </LinearGradient>
    );
  }

  // Connected but no valid JWT (restored session or JWT expired)
  if (isConnected && !isAuthenticated) {
    return (
      <LinearGradient
        colors={[colors.background, colors.surface, colors.background]}
        style={styles.container}
      >
        <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.content}>
          <Text style={[styles.logo, { color: colors.text.primary }]}>Token Rewards</Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            Wallet connected — sign in to continue
          </Text>
          <View style={styles.buttonWrapper}>
            <GradientButton title="Sign In" onPress={signIn} />
          </View>
        </Animated.View>
      </LinearGradient>
    );
  }

  const handleConnect = async () => {
    setConnecting(true);
    connectInitiated.current = true;
    try {
      await clearStaleWalletConnectSessions();
      await open();
    } finally {
      setConnecting(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.surface, colors.background]}
      style={styles.container}
    >
      <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.content}>
        <Text style={[styles.logo, { color: colors.text.primary }]}>Token Rewards</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          Browse bounties and earn ERC-20 token rewards on Ethereum
        </Text>

        <View style={styles.buttonWrapper}>
          <GradientButton
            title="Connect Wallet"
            onPress={handleConnect}
            loading={connecting}
            disabled={connecting}
          />
        </View>

        <Text style={[styles.hint, { color: colors.text.muted }]}>
          MetaMask, Trust Wallet, and more supported via WalletConnect
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  logo: {
    ...theme.typography.heading1,
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    ...theme.typography.small,
    textAlign: 'center',
    marginBottom: theme.spacing.xxl,
  },
  buttonWrapper: {
    marginBottom: theme.spacing.lg,
    backgroundColor: 'transparent',
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
  },
});
