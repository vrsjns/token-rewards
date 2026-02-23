import { StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Text } from '@/components/Themed';
import { GlassCard } from '@/components/GlassCard';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Bounty } from '@/types/bounty';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';

export function BountyCard({ bounty }: { bounty: Bounty }) {
  const { colors } = useThemeColors();

  return (
    <Link href={`/bounty/${bounty.id}`} asChild>
      <AnimatedPressable style={styles.wrapper}>
        <GlassCard>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              {bounty.title}
            </Text>
            <View style={[styles.badge, { backgroundColor: colors.status[bounty.status] }]}>
              <Text style={[styles.badgeText, { color: '#ffffff' }]}>
                {bounty.status.replace('_', ' ')}
              </Text>
            </View>
          </View>
          <Text style={[styles.description, { color: colors.text.secondary }]} numberOfLines={2}>
            {bounty.description}
          </Text>
          <Text style={[styles.reward, { color: colors.accent.primary }]}>
            {bounty.reward} {bounty.tokenSymbol}
          </Text>
        </GlassCard>
      </AnimatedPressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: theme.spacing.lg,
    marginVertical: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    backgroundColor: 'transparent',
  },
  title: {
    ...theme.typography.bodyBold,
    fontSize: 16,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  badgeText: {
    ...theme.typography.badge,
    textTransform: 'capitalize',
  },
  description: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
  reward: {
    fontSize: 15,
    fontWeight: '700',
  },
});
