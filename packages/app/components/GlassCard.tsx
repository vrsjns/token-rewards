import { StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';

type GlassCardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
};

export function GlassCard({ children, style, intensity = 30 }: GlassCardProps) {
  const { colors, blurTint } = useThemeColors();

  return (
    <BlurView
      tint={blurTint}
      intensity={intensity}
      style={[
        styles.card,
        { borderColor: colors.glass.border, backgroundColor: colors.glass.background },
        style,
      ]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    padding: theme.spacing.lg,
  },
});
