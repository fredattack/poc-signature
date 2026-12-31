import React from 'react';
import { Redirect } from 'expo-router';

/** An old or mistyped link opens the app where it starts. */
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
