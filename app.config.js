// Keep the development app separate from the installed release and its SQLite data.
module.exports = ({ config }) => {
  if (process.env.BUDGETIT_DEV_BUILD !== '1') return config;
  return {
    ...config,
    name: 'Budgetit Dev',
    scheme: 'budgetit-dev',
    android: { ...config.android, package: 'com.iamhashir.budgetit.dev' },
    ios: { ...config.ios, bundleIdentifier: 'com.iamhashir.budgetit.dev' },
  };
};
