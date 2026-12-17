// app.json holds the store configuration. EAS development and preview builds set APP_VARIANT so
// they install next to the store app with their own identifier and name.
const VARIANTS = {
  development: { suffix: 'dev', label: 'dev' },
  preview: { suffix: 'preview', label: 'prueba' },
};

module.exports = ({ config }) => {
  if (process.env.TENUE_REQUIRE_TRY_ON === '1') {
    for (const name of ['EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_SUPABASE_URL']) {
      const url = new URL(process.env[name] || 'about:blank');
      if (
        url.protocol !== 'https:' ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
      )
        throw new Error(
          'Tenue TestFlight requires a public HTTPS URL for ' + name,
        );
    }
    if (
      !process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim().startsWith(
        'sb_publishable_',
      )
    )
      throw new Error('Tenue TestFlight requires a Supabase publishable key');
  }
  const variant = VARIANTS[process.env.APP_VARIANT];
  if (!variant) return config;
  return {
    ...config,
    name: `${config.name} (${variant.label})`,
    ios: {
      ...config.ios,
      bundleIdentifier: `${config.ios.bundleIdentifier}.${variant.suffix}`,
    },
    android: {
      ...config.android,
      package: `${config.android.package}.${variant.suffix}`,
    },
  };
};
