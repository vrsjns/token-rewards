import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Text } from '@/components/Themed';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GradientButton';
import { EmptyState } from '@/components/EmptyState';
import { fetchBounty, fulfillBounty } from '@/lib/api';
import { useThemeColors } from '@/config/ThemeContext';
import { theme } from '@/constants/theme';
import { Bounty } from '@/types/bounty';

export default function BountyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useThemeColors();

  const [bounty, setBounty] = useState<Bounty | null>(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const loadBounty = useCallback(() => {
    let cancelled = false;

    setFetchLoading(true);
    setFetchError(null);
    fetchBounty(id)
      .then((data) => {
        if (!cancelled) setBounty(data);
      })
      .catch((err) => {
        if (!cancelled) setFetchError(err instanceof Error ? err.message : 'Failed to load bounty');
      })
      .finally(() => {
        if (!cancelled) setFetchLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(loadBounty, [loadBounty]);

  if (fetchLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent.primary} />
      </View>
    );
  }

  if (fetchError || !bounty) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon="question-circle" title={fetchError || 'Bounty not found'} />
      </View>
    );
  }

  const handleFulfill = async () => {
    setLoading(true);
    try {
      const result = await fulfillBounty(bounty.id);
      loadBounty();
      Alert.alert(
        'Bounty Fulfilled!',
        `Tokens minted successfully.\n\nTx: ${result.txHash}`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const isOpen = bounty.status === 'open';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Animated.Text
        entering={FadeInDown.duration(400)}
        style={[styles.title, { color: colors.text.primary }]}
      >
        {bounty.title}
      </Animated.Text>

      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <GlassCard style={styles.row}>
          <Text style={[styles.label, { color: colors.text.secondary }]}>Reward</Text>
          <Text style={[styles.rewardValue, { color: colors.accent.primary }]}>
            {bounty.reward} {bounty.tokenSymbol}
          </Text>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(400)}>
        <GlassCard style={styles.row}>
          <Text style={[styles.label, { color: colors.text.secondary }]}>Status</Text>
          <Text style={[styles.statusValue, { color: colors.text.primary }]}>
            {bounty.status.replace('_', ' ')}
          </Text>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(400)}>
        <GlassCard style={styles.descriptionCard}>
          <Text style={[styles.descriptionTitle, { color: colors.text.secondary }]}>
            Description
          </Text>
          <Text style={[styles.description, { color: colors.text.primary }]}>
            {bounty.description}
          </Text>
        </GlassCard>
      </Animated.View>

      {isOpen && (
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <GradientButton
            title="Fulfill Bounty"
            onPress={handleFulfill}
            loading={loading}
            disabled={loading}
          />
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: theme.spacing.lg,
  },
  title: {
    ...theme.typography.heading2,
    marginBottom: theme.spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  label: {
    ...theme.typography.small,
  },
  rewardValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusValue: {
    ...theme.typography.small,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  descriptionCard: {
    marginBottom: theme.spacing.xl,
  },
  descriptionTitle: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
});
