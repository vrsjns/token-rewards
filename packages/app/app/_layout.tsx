// compat polyfill MUST be the first import
import '@walletconnect/react-native-compat';

// Suppress known WalletConnect "session topic doesn't exist" promise rejections.
// These are non-fatal race conditions in the WC sign-client relay handler that
// surface when stale sessions are validated against the relay after the app
// returns from a background/deep-link transition.
const _origHandler = (globalThis as any).ErrorUtils?.getGlobalHandler?.();
if (_origHandler) {
  (globalThis as any).ErrorUtils.setGlobalHandler(
    (error: any, isFatal?: boolean) => {
      if (
        !isFatal &&
        typeof error?.message === 'string' &&
        (/session topic doesn't exist/i.test(error.message) ||
         /No matching key/i.test(error.message))
      ) {
        return; // swallow silently
      }
      _origHandler(error, isFatal);
    }
  );
}

import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AppKitProvider, AppKit } from '@reown/appkit-react-native';
import { appKit } from '@/config/appkit';
import { ThemeContextProvider, useThemeColors } from '@/config/ThemeContext';
import { AuthProvider } from '@/config/AuthContext';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'login',
};

SplashScreen.preventAutoHideAsync();

function NavigationContent() {
  const { colors, isDark } = useThemeColors();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text.primary,
      border: colors.glass.border,
      primary: colors.accent.primary,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="bounty/[id]"
          options={{
            title: 'Bounty Details',
            headerBackTitle: 'Back',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text.primary,
            headerLeft: Platform.OS === 'ios'
              ? ({ tintColor }) => (
                  <Pressable onPress={() => router.back()} hitSlop={8}>
                    <FontAwesome name="chevron-left" size={18} color={tintColor} />
                  </Pressable>
                )
              : undefined,
          }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  const content = (
    <ThemeContextProvider>
      <NavigationContent />
    </ThemeContextProvider>
  );

  if (!appKit) {
    return content;
  }

  return (
    <AppKitProvider instance={appKit}>
      <AuthProvider>
        {content}
      </AuthProvider>
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <AppKit />
      </View>
    </AppKitProvider>
  );
}
