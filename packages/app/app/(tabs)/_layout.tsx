import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs, Redirect } from 'expo-router';
import { useAccount } from '@reown/appkit-react-native';
import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';
import { useThemeColors } from '@/config/ThemeContext';
import { useAuth } from '@/config/AuthContext';

function TabBarIcon(props: { name: React.ComponentProps<typeof FontAwesome>['name']; color: string }) {
  return <FontAwesome size={24} style={{ marginBottom: -3 }} {...props} />;
}

function TabBarBackground() {
  const { blurTint } = useThemeColors();
  return <BlurView tint={blurTint} intensity={40} style={StyleSheet.absoluteFill} />;
}

export default function TabLayout() {
  const { isConnected } = useAccount();
  const { isAuthenticated } = useAuth();
  const { colors } = useThemeColors();

  if (!isConnected || !isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent.primary,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarBackground: () => <TabBarBackground />,
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          position: 'absolute',
          elevation: 0,
        },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text.primary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Bounties',
          tabBarIcon: ({ color }) => <TabBarIcon name="list" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
        }}
      />
    </Tabs>
  );
}
