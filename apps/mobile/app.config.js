// Everything is in app.json, except the name people see on the phone: it comes
// from app-name.json, which the screens read too. `expo.name` stays as it is,
// because it also names the native project.

const { withInfoPlist, withStringsXml } = require('expo/config-plugins');
const { name } = require('./app-name.json');

const withDisplayName = (config) => {
  const withIos = withInfoPlist(config, (ios) => {
    ios.modResults.CFBundleDisplayName = name;
    // iOS says this one when it asks to open the page of Google
    ios.modResults.CFBundleName = name;
    return ios;
  });
  return withStringsXml(withIos, (android) => {
    const entry = android.modResults.resources.string?.find(
      ({ $ }) => $.name === 'app_name'
    );
    if (entry) {
      entry._ = name;
    }
    return android;
  });
};

module.exports = ({ config }) => ({
  ...config,
  plugins: [...config.plugins, withDisplayName],
});
