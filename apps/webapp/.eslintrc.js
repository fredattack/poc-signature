module.exports = {
  root: true,
  extends: ['@signature/eslint-config/react.js'],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
  ignorePatterns: ['dist/', 'node_modules/', 'vite.config.ts'],
};
