// ---------------------------------------------------------------------------
// @walletconnect/react-native-compat — no-op
// ---------------------------------------------------------------------------
jest.mock('@walletconnect/react-native-compat', () => ({}));

// ---------------------------------------------------------------------------
// @reown/appkit-react-native — mock hooks + components
// ---------------------------------------------------------------------------
jest.mock('@reown/appkit-react-native', () => {
  const mockReact = require('react');
  return {
    createAppKit: jest.fn(() => ({})),
    useAppKit: jest.fn(() => ({ open: jest.fn() })),
    useAccount: jest.fn(() => ({ isConnected: false, address: undefined })),
    useProvider: jest.fn(() => ({ provider: null })),
    AppKitProvider: ({ children }: { children: any }) => children,
    AppKit: () => null,
  };
});

// ---------------------------------------------------------------------------
// @reown/appkit-ethers-react-native — mock adapter
// ---------------------------------------------------------------------------
jest.mock('@reown/appkit-ethers-react-native', () => ({
  EthersAdapter: jest.fn(),
}));

// ---------------------------------------------------------------------------
// expo-router — mock navigation primitives
// ---------------------------------------------------------------------------
jest.mock('expo-router', () => {
  const mockReact = require('react');
  return {
    Link: ({ children, ...props }: any) =>
      mockReact.createElement('View', { testID: 'mock-link', ...props }, children),
    Redirect: ({ href }: { href: string }) =>
      mockReact.createElement('View', { testID: `redirect-${href}` }),
    useLocalSearchParams: jest.fn(() => ({})),
    useFocusEffect: (cb: () => (() => void) | void) => {
      mockReact.useEffect(() => {
        const cleanup = cb();
        return typeof cleanup === 'function' ? cleanup : undefined;
      }, []);
    },
    router: {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    },
    Stack: Object.assign(
      ({ children }: { children: any }) => children,
      { Screen: () => null },
    ),
    Tabs: Object.assign(
      ({ children }: { children: any }) => children,
      { Screen: () => null },
    ),
  };
});

// ---------------------------------------------------------------------------
// @react-native-async-storage/async-storage — in-memory mock
// ---------------------------------------------------------------------------
jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key: string) => Promise.resolve(store[key] ?? null)),
      setItem: jest.fn((key: string, value: string) => {
        store[key] = value;
        return Promise.resolve();
      }),
      removeItem: jest.fn((key: string) => {
        delete store[key];
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() => Promise.resolve(Object.keys(store))),
      multiGet: jest.fn((keys: string[]) =>
        Promise.resolve(keys.map((k) => [k, store[k] ?? null])),
      ),
      multiRemove: jest.fn((keys: string[]) => {
        keys.forEach((k) => delete store[k]);
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        Object.keys(store).forEach((k) => delete store[k]);
        return Promise.resolve();
      }),
    },
  };
});

// ---------------------------------------------------------------------------
// expo-linear-gradient — pass-through View wrapper
// ---------------------------------------------------------------------------
jest.mock('expo-linear-gradient', () => {
  const mockReact = require('react');
  return {
    LinearGradient: ({ children, ...props }: any) =>
      mockReact.createElement('View', { testID: 'linear-gradient', ...props }, children),
  };
});

// ---------------------------------------------------------------------------
// expo-blur — pass-through View wrapper
// ---------------------------------------------------------------------------
jest.mock('expo-blur', () => {
  const mockReact = require('react');
  return {
    BlurView: ({ children, ...props }: any) =>
      mockReact.createElement('View', { testID: 'blur-view', ...props }, children),
  };
});

// ---------------------------------------------------------------------------
// react-native-reanimated — minimal mock
// ---------------------------------------------------------------------------
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  return {
    __esModule: true,
    default: {
      createAnimatedComponent: (Component: any) => Component,
      View,
      Text,
    },
    useSharedValue: (init: any) => ({ value: init }),
    useAnimatedStyle: (fn: () => any) => fn(),
    withSpring: (val: any) => val,
    withTiming: (val: any) => val,
    FadeInUp: { duration: () => ({ springify: () => ({}) }) },
    FadeInDown: { delay: () => ({ springify: () => ({}) }) },
    FadeIn: { duration: () => ({}) },
    Animated: { View, Text },
  };
});

// ---------------------------------------------------------------------------
// react-native-worklets — stub
// ---------------------------------------------------------------------------
jest.mock('react-native-worklets', () => ({}));

// ---------------------------------------------------------------------------
// @expo/vector-icons/FontAwesome — Text stub
// ---------------------------------------------------------------------------
jest.mock('@expo/vector-icons/FontAwesome', () => {
  const mockReact = require('react');
  const { Text } = require('react-native');
  return {
    __esModule: true,
    default: ({ name, ...props }: any) =>
      mockReact.createElement(Text, props, name),
  };
});

// ---------------------------------------------------------------------------
// expo-splash-screen — stubs
// ---------------------------------------------------------------------------
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

// ---------------------------------------------------------------------------
// expo-font — stubs
// ---------------------------------------------------------------------------
jest.mock('expo-font', () => ({
  useFonts: jest.fn(() => [true, null]),
  isLoaded: jest.fn(() => true),
}));

// ---------------------------------------------------------------------------
// expo-status-bar — stub
// ---------------------------------------------------------------------------
jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

// ---------------------------------------------------------------------------
// @react-navigation/bottom-tabs — useBottomTabBarHeight stub
// ---------------------------------------------------------------------------
jest.mock('@react-navigation/bottom-tabs', () => ({
  useBottomTabBarHeight: jest.fn(() => 49),
}));

// ---------------------------------------------------------------------------
// @react-navigation/native — stubs
// ---------------------------------------------------------------------------
jest.mock('@react-navigation/native', () => ({
  DarkTheme: { dark: true, colors: { background: '#000', card: '#000', text: '#fff', border: '#333', primary: '#0f0', notification: '#f00' } },
  DefaultTheme: { dark: false, colors: { background: '#fff', card: '#fff', text: '#000', border: '#ccc', primary: '#00f', notification: '#f00' } },
  ThemeProvider: ({ children }: { children: any }) => children,
}));

// ---------------------------------------------------------------------------
// expo-constants — stub
// ---------------------------------------------------------------------------
jest.mock('expo-constants', () => ({
  expoConfig: { extra: {} },
}));
