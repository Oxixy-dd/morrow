import type { ConfigContext, ExpoConfig } from 'expo/config';

// Only the dedicated web build sets this flag. Expo Go and native builds retain
// the existing app.json configuration and root-level navigation.
export default function appConfig({ config }: ConfigContext): ExpoConfig {
  return {
    ...config,
    name: config.name ?? 'Morrow',
    slug: config.slug ?? 'morrow',
    experiments: {
      ...config.experiments,
      ...(process.env.MORROW_GITHUB_PAGES === '1' ? { baseUrl: '/morrow' } : {}),
    },
  };
}
