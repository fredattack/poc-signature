// Subscription details card

import React, { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { BackendSubscription } from '@/types/backend.types';
import { usePremium } from '@/hooks/usePremium';
import { useAnalytics } from '@/hooks/useAnalytics';
import { ANALYTICS_EVENTS } from '@/constants/analytics-events';
import {
  PREMIUM_ANNUAL_PRICE,
  PREMIUM_MONTHLY_PRICE,
} from '@signature/shared/utils';
import { fonts, useThemeTokens } from '@signature/ui/theme';

export interface SubscriptionCardProps {
  subscription: BackendSubscription;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
}) => {
  const { cancelSubscription, isLoading } = usePremium();
  const { track } = useAnalytics();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleCancel = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel? You will lose access to premium features at the end of your billing period.',
      [
        {
          text: 'Keep Subscription',
          style: 'cancel',
        },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: () =>
            void (async () => {
              const success = await cancelSubscription();
              if (success) {
                track(ANALYTICS_EVENTS.SUBSCRIPTION_CANCELED, {
                  plan_type: subscription.plan,
                });
                Alert.alert(
                  'Subscription Canceled',
                  'Your subscription will remain active until the end of your billing period.'
                );
              }
            })(),
        },
      ]
    );
  };

  const getStatusBadgeColor = () => {
    switch (subscription.status) {
      case 'active':
        return theme.colors.feedback.success;
      case 'trialing':
        return theme.colors.feedback.info;
      case 'canceled':
        return theme.colors.text.secondary;
      case 'past_due':
        return theme.colors.feedback.critical;
      default:
        return theme.colors.text.secondary;
    }
  };

  const getStatusLabel = () => {
    switch (subscription.status) {
      case 'active':
        return 'Active';
      case 'trialing':
        return 'Free Trial';
      case 'canceled':
        return 'Canceled';
      case 'past_due':
        return 'Past Due';
      default:
        return 'Unknown';
    }
  };

  const getPlanPrice = () => {
    return subscription.plan === 'annual'
      ? `$${PREMIUM_ANNUAL_PRICE}/year`
      : `$${PREMIUM_MONTHLY_PRICE}/month`;
  };

  const formatDate = (dateValue: string) => {
    return new Date(dateValue).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.planName}>
          {subscription.plan === 'annual' ? 'Annual' : 'Monthly'} Plan
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusBadgeColor() },
          ]}
        >
          <Text style={styles.statusText}>{getStatusLabel()}</Text>
        </View>
      </View>

      <Text style={styles.price}>{getPlanPrice()}</Text>

      <View style={styles.detailsContainer}>
        {subscription.status === 'trialing' && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Trial ends:</Text>
            <Text style={styles.detailValue}>
              {formatDate(subscription.current_period_end)}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {subscription.cancel_at_period_end ? 'Access until:' : 'Renews on:'}
          </Text>
          <Text style={styles.detailValue}>
            {formatDate(subscription.current_period_end)}
          </Text>
        </View>
      </View>

      {subscription.cancel_at_period_end ? (
        <Text style={styles.canceledText}>
          Your subscription will end on{' '}
          {formatDate(subscription.current_period_end)}
        </Text>
      ) : (
        <Button
          title="Cancel Subscription"
          onPress={handleCancel}
          variant="secondary"
          fullWidth
          loading={isLoading}
          disabled={isLoading}
        />
      )}
    </Card>
  );
};

const createStyles = ({
  colors,
  tokens,
}: ReturnType<typeof useThemeTokens>) => {
  const headingTypography = {
    fontFamily: tokens.typography.headingM.fontFamily,
    fontSize: tokens.typography.headingM.fontSize,
    lineHeight: tokens.typography.headingM.lineHeight,
    letterSpacing: tokens.typography.headingM.letterSpacing,
  };

  const priceTypography = {
    fontFamily: tokens.typography.headingL.fontFamily,
    fontSize: tokens.typography.headingL.fontSize,
    lineHeight: tokens.typography.headingL.lineHeight,
    letterSpacing: tokens.typography.headingL.letterSpacing,
  };

  const bodyTypography = {
    fontFamily: tokens.typography.body.fontFamily,
    fontSize: tokens.typography.body.fontSize,
    lineHeight: tokens.typography.body.lineHeight,
    letterSpacing: tokens.typography.body.letterSpacing,
  };

  const captionTypography = {
    fontFamily: fonts.semibold,
    fontSize: tokens.typography.caption.fontSize,
    lineHeight: tokens.typography.caption.lineHeight,
    letterSpacing: tokens.typography.caption.letterSpacing,
  };

  return StyleSheet.create({
    canceledText: {
      ...bodyTypography,
      color: colors.feedback.critical,
      textAlign: 'center',
    },
    detailLabel: {
      ...bodyTypography,
      color: colors.text.secondary,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: tokens.spacing.xs,
    },
    detailValue: {
      ...bodyTypography,
      color: colors.text.primary,
      fontFamily: fonts.semibold,
    },
    detailsContainer: {
      marginBottom: tokens.spacing.md,
    },
    header: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: tokens.spacing.sm,
    },
    planName: {
      ...headingTypography,
      color: colors.text.primary,
    },
    price: {
      ...priceTypography,
      color: colors.text.primary,
      marginBottom: tokens.spacing.md,
    },
    statusBadge: {
      borderRadius: tokens.radii.mild,
      paddingHorizontal: tokens.spacing.sm,
      paddingVertical: tokens.spacing.micro,
    },
    statusText: {
      ...captionTypography,
      color: colors.text.inverse,
    },
  });
};
