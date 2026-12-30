/**
 * Authentication Hook
 *
 * Provides authentication state and actions from the real authStore.
 * Wraps the Zustand store for convenient component usage.
 */

import { useCallback, useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    requiresMFA,
    mfaSessionToken,
    login: storeLogin,
    register,
    loginWithOAuth,
    logout,
    refreshToken,
    setupMFA,
    verifyMFA,
    enableMFA,
    disableMFA,
    forgotPassword,
    resetPassword,
    clearError,
  } = useAuthStore();

  // Anonymous mode state (local to hook, not persisted)
  const [isAnonymous, setAnonymous] = useState(false);

  // Wrapper for login that accepts either (email, password) or { email, password }
  const login = useCallback(
    async (
      emailOrRequest: string | { email: string; password: string },
      password?: string
    ) => {
      if (typeof emailOrRequest === 'string' && password) {
        await storeLogin(emailOrRequest, password);
      } else if (typeof emailOrRequest === 'object') {
        await storeLogin(emailOrRequest.email, emailOrRequest.password);
      }
    },
    [storeLogin]
  );

  // OAuth login wrappers
  const loginWithGoogle = useCallback(
    async (accessToken: string) => {
      await loginWithOAuth('google', accessToken);
    },
    [loginWithOAuth]
  );

  const loginWithApple = useCallback(
    async (identityToken: string) => {
      await loginWithOAuth('apple', identityToken);
    },
    [loginWithOAuth]
  );

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    isAnonymous,
    requiresMFA,
    mfaSessionToken,

    // Auth actions
    login,
    register,
    loginWithGoogle,
    loginWithApple,
    loginWithOAuth,
    logout,
    refreshToken,

    // MFA actions
    setupMFA,
    verifyMFA,
    enableMFA,
    disableMFA,

    // Password reset
    forgotPassword,
    resetPassword,

    // Utilities
    setAnonymous,
    clearError,
  };
};
