import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.liquidglass.music',
  appName: 'LiquidGlass',
  webDir: 'dist',
  backgroundColor: '#05070d',
  ios: {
    contentInset: 'never',
  },
}

export default config
