// Google opens its own window and gives back a proof of who the person is

import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '@/constants/app';

/** Resolves to null when the person closes the window. */
export const askGoogle = async (): Promise<string | null> => {
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
  });
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) {
    return null;
  }
  // Our server keeps the session: next time, Google asks which account again
  await GoogleSignin.signOut();
  if (!response.data.idToken) {
    throw new Error('Google gave no identity token');
  }
  return response.data.idToken;
};
