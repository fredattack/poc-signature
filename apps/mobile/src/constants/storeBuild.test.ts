import eas from '../../eas.json';

/** What the builds of the stores may contain, and nothing else. */
const ALLOWED = {
  EXPO_PUBLIC_API_URL: 'https://api.signature.hddev.be/api/v1',
  EXPO_PUBLIC_PLUS_CODE: '0',
  EXPO_PUBLIC_SHOW_ALL: '0',
  ORG_GRADLE_PROJECT_reactNativeArchitectures: 'armeabi-v7a,arm64-v8a',
};

test('the builds of the stores have no setting of the test builds', () => {
  expect(eas.build.stores.env).toEqual(ALLOWED);
});
