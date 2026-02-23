import { StyleSheet, View } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';
import { Text } from '@/components/Themed';

type EmptyStateProps = {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  title: string;
  message?: string;
};

export function EmptyState({ icon, title, message }: EmptyStateProps) {
  const { colors } = useThemeColors();

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
      <FontAwesome name={icon} size={48} color={colors.text.muted} style={styles.icon} />
      <Text style={[styles.title, { color: colors.text.secondary }]}>{title}</Text>
      {message && (
        <Text style={[styles.message, { color: colors.text.muted }]}>{message}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.xl,
  },
  icon: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    ...theme.typography.body,
    textAlign: 'center',
  },
  message: {
    ...theme.typography.small,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
});
