const { getDefaultConfig } = require('expo/metro-config');

// Expo détecte le monorepo pnpm : aucune surcharge n'est nécessaire.
module.exports = getDefaultConfig(__dirname);
