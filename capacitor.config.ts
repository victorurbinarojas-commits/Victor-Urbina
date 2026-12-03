import type {CapacitorConfig} from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.fondoclaro.app',
  appName: 'Fondo Claro',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#FAF7F0',
  },
  android: {
    backgroundColor: '#FAF7F0',
  },
};

export default config;
