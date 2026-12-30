/**
 * Premium Subscription Store
 *
 * Zustand store for managing premium subscription state.
 * Integrates with the real backend API for subscription management.
 */

import { create } from 'zustand';
import { Linking } from 'react-native';
import { subscriptionsApi } from '@signature/shared/api';
import type {
  BackendSubscription,
  SubscriptionPlan,
} from '@/types/backend.types';
import { asyncStorage } from '../services/storage/async-storage';

// ============================================================================
// CONSTANTS
// ============================================================================

const PREMIUM_CACHE_KEY = '@signature_app/premium_status';
const SUBSCRIPTION_CACHE_KEY = '@signature_app/subscription';

// ============================================================================
// TYPES
// ============================================================================

interface PremiumState {
  isPremium: boolean;
  subscription: BackendSubscription | null;
  plans: SubscriptionPlan[];
  isLoading: boolean;
  error: string | null;
  checkoutUrl: string | null;

  // Actions
  loadCachedStatus: () => Promise<void>;
  checkPremiumStatus: () => Promise<void>;
  fetchPlans: () => Promise<void>;
  startCheckout: (planId: string) => Promise<boolean>;
  openCheckout: () => Promise<void>;
  cancelSubscription: () => Promise<boolean>;
  refreshStatus: () => Promise<void>;
  setIsPremium: (isPremium: boolean) => void;
  clearError: () => void;
}

// ============================================================================
// STORE
// ============================================================================

export const usePremiumStore = create<PremiumState>((set, get) => ({
  isPremium: false,
  subscription: null,
  plans: [],
  isLoading: false,
  error: null,
  checkoutUrl: null,

  /**
   * Load cached premium status (for fast startup)
   */
  loadCachedStatus: async () => {
    try {
      const [cachedPremium, cachedSubscription] = await Promise.all([
        asyncStorage.get<boolean>(PREMIUM_CACHE_KEY),
        asyncStorage.get<BackendSubscription>(SUBSCRIPTION_CACHE_KEY),
      ]);

      if (cachedPremium !== null) {
        set({ isPremium: cachedPremium });
      }

      if (cachedSubscription) {
        set({ subscription: cachedSubscription });
      }
    } catch (error) {
      console.error('Failed to load cached premium status:', error);
    }
  },

  /**
   * Check premium status from backend
   */
  checkPremiumStatus: async () => {
    set({ isLoading: true, error: null });

    try {
      // Check if user has premium access
      const isPremium = await subscriptionsApi.hasPremiumAccess();

      // Get subscription details
      const statusResponse = await subscriptionsApi.getStatus();
      const subscription = statusResponse.success ? statusResponse.data : null;

      // Cache status
      await Promise.all([
        asyncStorage.set(PREMIUM_CACHE_KEY, isPremium),
        subscription
          ? asyncStorage.set(SUBSCRIPTION_CACHE_KEY, subscription)
          : asyncStorage.remove(SUBSCRIPTION_CACHE_KEY),
      ]);

      set({
        isPremium,
        subscription,
        isLoading: false,
      });
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to check premium status',
        isLoading: false,
      });
    }
  },

  /**
   * Fetch available subscription plans
   */
  fetchPlans: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await subscriptionsApi.getPlans();

      if (response.success && response.data) {
        set({ plans: response.data, isLoading: false });
      } else {
        set({
          error: response.error?.message ?? 'Failed to fetch plans',
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch plans',
        isLoading: false,
      });
    }
  },

  /**
   * Start checkout process for a subscription plan
   * Returns true if checkout session was created successfully
   */
  startCheckout: async (planId: string) => {
    set({ isLoading: true, error: null, checkoutUrl: null });

    try {
      const response = await subscriptionsApi.createCheckoutSession(planId);

      if (response.success && response.data) {
        set({
          checkoutUrl: response.data.checkout_url,
          isLoading: false,
        });
        return true;
      }

      set({
        error: response.error?.message ?? 'Failed to create checkout session',
        isLoading: false,
      });
      return false;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Failed to start checkout',
        isLoading: false,
      });
      return false;
    }
  },

  /**
   * Open checkout URL in browser
   * Call this after startCheckout() returns true
   */
  openCheckout: async () => {
    const { checkoutUrl } = get();

    if (!checkoutUrl) {
      set({ error: 'No checkout URL available. Call startCheckout() first.' });
      return;
    }

    try {
      const canOpen = await Linking.canOpenURL(checkoutUrl);

      if (canOpen) {
        await Linking.openURL(checkoutUrl);
      } else {
        set({ error: 'Cannot open checkout URL' });
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Failed to open checkout',
      });
    }
  },

  /**
   * Cancel current subscription
   * Subscription will remain active until current period ends
   */
  cancelSubscription: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await subscriptionsApi.cancel();

      if (response.success) {
        // Update subscription to mark as canceling
        const currentSubscription = get().subscription;

        if (currentSubscription) {
          const updatedSubscription = {
            ...currentSubscription,
            cancel_at_period_end: true,
          };

          await asyncStorage.set(SUBSCRIPTION_CACHE_KEY, updatedSubscription);

          set({
            subscription: updatedSubscription,
            isLoading: false,
          });
        } else {
          set({ isLoading: false });
        }

        return true;
      }

      set({
        error: response.error?.message ?? 'Failed to cancel subscription',
        isLoading: false,
      });
      return false;
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to cancel subscription',
        isLoading: false,
      });
      return false;
    }
  },

  /**
   * Refresh premium status after checkout completion
   * Call this when returning from checkout flow
   */
  refreshStatus: async () => {
    set({ checkoutUrl: null }); // Clear checkout URL
    await get().checkPremiumStatus();
  },

  /**
   * Manually set premium status (for testing or local override)
   */
  setIsPremium: (isPremium: boolean) => {
    set({ isPremium });
    void asyncStorage.set(PREMIUM_CACHE_KEY, isPremium);
  },

  /**
   * Clear error message
   */
  clearError: () => {
    set({ error: null });
  },
}));

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get premium features list
 */
export function getPremiumFeatures(): string[] {
  return subscriptionsApi.getPremiumFeatures();
}
