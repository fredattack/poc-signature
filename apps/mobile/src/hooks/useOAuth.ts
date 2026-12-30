/**
 * OAuth Hook
 *
 * Handles OAuth authentication with Google and Apple providers.
 * Uses expo-auth-session for Google and expo-apple-authentication for Apple.
 *
 * IMPORTANT: Before using, install required packages:
 * npx expo install expo-auth-session expo-crypto expo-web-browser @react-native-apple-authentication/apple-authentication
 */

import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useAuthStore } from '@/store/authStore';

// OAuth Configuration
// These should be set in your app config or environment variables
const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '';
const GOOGLE_REDIRECT_URI = process.env.EXPO_PUBLIC_GOOGLE_REDIRECT_URI ?? '';

export type OAuthProvider = 'google' | 'apple';

export interface UseOAuthResult {
  isLoading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<boolean>;
  loginWithApple: () => Promise<boolean>;
  clearError: () => void;
}

/**
 * OAuth authentication hook
 *
 * Provides methods for Google and Apple sign-in that integrate with the auth store.
 */
export const useOAuth = (): UseOAuthResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { loginWithOAuth } = useAuthStore();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Login with Google
   *
   * Uses expo-auth-session to get an access token, then sends it to the backend.
   */
  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if Google OAuth is configured
      if (!GOOGLE_CLIENT_ID) {
        throw new Error(
          'Google OAuth is not configured. Set EXPO_PUBLIC_GOOGLE_CLIENT_ID in your environment.'
        );
      }

      // Dynamic import to handle missing package gracefully
      let AuthSession;
      let WebBrowser;
      try {
        AuthSession = await import('expo-auth-session');
        WebBrowser = await import('expo-web-browser');
      } catch {
        throw new Error(
          'expo-auth-session or expo-web-browser is not installed. Run: npx expo install expo-auth-session expo-crypto expo-web-browser'
        );
      }

      // Warm up the browser (Android only)
      if (Platform.OS === 'android') {
        await WebBrowser.warmUpAsync();
      }

      // Fetch Google OAuth discovery document (async alternative to useAutoDiscovery hook)
      const discovery = await AuthSession.fetchDiscoveryAsync(
        'https://accounts.google.com'
      );

      if (!discovery) {
        throw new Error('Failed to discover Google OAuth endpoints');
      }

      const request = new AuthSession.AuthRequest({
        clientId: GOOGLE_CLIENT_ID,
        redirectUri:
          GOOGLE_REDIRECT_URI ||
          AuthSession.makeRedirectUri({
            scheme: 'signature-app',
            path: 'oauth/callback',
          }),
        scopes: ['openid', 'profile', 'email'],
        responseType: AuthSession.ResponseType.Token,
      });

      // Prompt user to authenticate
      const result = await request.promptAsync(discovery);

      // Cool down the browser (Android only)
      if (Platform.OS === 'android') {
        await WebBrowser.coolDownAsync();
      }

      if (result.type === 'success' && result.authentication?.accessToken) {
        // Send token to backend
        await loginWithOAuth('google', result.authentication.accessToken);
        setIsLoading(false);
        return true;
      }

      if (result.type === 'cancel') {
        setError('Connexion Google annulée');
      } else if (result.type === 'error') {
        setError(result.error?.message ?? 'Erreur de connexion Google');
      }

      setIsLoading(false);
      return false;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur de connexion Google';
      setError(errorMessage);
      setIsLoading(false);
      return false;
    }
  }, [loginWithOAuth]);

  /**
   * Login with Apple
   *
   * Uses expo-apple-authentication on iOS, shows alert on Android.
   */
  const loginWithApple = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Apple Sign-In is only available on iOS
      if (Platform.OS !== 'ios') {
        Alert.alert(
          'Non disponible',
          "La connexion avec Apple n'est disponible que sur iOS.",
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return false;
      }

      // Dynamic import to handle missing package gracefully
      let AppleAuthentication;
      try {
        AppleAuthentication = await import('expo-apple-authentication');
      } catch {
        throw new Error(
          'expo-apple-authentication is not installed. Run: npx expo install expo-apple-authentication'
        );
      }

      // Check if Apple Sign-In is available
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        throw new Error("Apple Sign-In n'est pas disponible sur cet appareil");
      }

      // Request Apple Sign-In
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        ],
      });

      if (credential.identityToken) {
        // Send identity token to backend
        await loginWithOAuth('apple', credential.identityToken);
        setIsLoading(false);
        return true;
      }

      throw new Error("Aucun token d'identité reçu d'Apple");
    } catch (err) {
      // Handle specific Apple errors
      if (err instanceof Error) {
        if (
          err.message.includes('canceled') ||
          err.message.includes('cancelled')
        ) {
          setError('Connexion Apple annulée');
        } else {
          setError(err.message);
        }
      } else {
        setError('Erreur de connexion Apple');
      }
      setIsLoading(false);
      return false;
    }
  }, [loginWithOAuth]);

  return {
    isLoading,
    error,
    loginWithGoogle,
    loginWithApple,
    clearError,
  };
};

export default useOAuth;
