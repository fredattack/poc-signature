module.exports = {
  extends: ['./react.js', 'plugin:react-native/all'],
  env: {
    'react-native/react-native': true,
  },
  plugins: ['react-native'],
  rules: {
    // React Native specific
    // Disabled: false positives when styles are created via functions/useMemo
    // See: https://github.com/intellicode/eslint-plugin-react-native/issues/270
    'react-native/no-unused-styles': 'off',
    'react-native/split-platform-components': 'warn',
    'react-native/no-inline-styles': 'warn',
    'react-native/no-color-literals': 'warn',
    'react-native/no-raw-text': 'off', // Can be too strict for some use cases
  },
  ignorePatterns: [
    'node_modules/',
    'dist/',
    'build/',
    '.expo/',
    'coverage/',
    'ios/',
    'android/',
    '*.config.js',
  ],
};
