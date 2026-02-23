import { TextStyle } from 'react-native';

// ---------------------------------------------------------------------------
// Color palette types
// ---------------------------------------------------------------------------

export type ThemeColors = {
  background: string;
  surface: string;
  glass: { background: string; border: string };
  text: { primary: string; secondary: string; muted: string };
  accent: { primary: string; secondary: string };
  status: { open: string; in_progress: string; completed: string };
  error: string;
  errorEnd: string;
};

export type ThemeGradients = {
  primary: readonly [string, string];
  error: readonly [string, string];
  surface: readonly [string, string];
};

export type ThemeShadows = {
  sm: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  md: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  glow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
};

// ---------------------------------------------------------------------------
// Dark palette
// ---------------------------------------------------------------------------

export const darkColors: ThemeColors = {
  background: '#0a0a0f',
  surface: '#12121a',
  glass: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.08)',
  },
  text: {
    primary: '#ffffff',
    secondary: '#aaaaaa',
    muted: '#666666',
  },
  accent: {
    primary: '#00C853',
    secondary: '#00BFA5',
  },
  status: {
    open: '#00C853',
    in_progress: '#FF9800',
    completed: '#9E9E9E',
  },
  error: '#c0392b',
  errorEnd: '#e74c3c',
};

export const darkGradients: ThemeGradients = {
  primary: ['#00C853', '#00BFA5'],
  error: ['#c0392b', '#e74c3c'],
  surface: ['#0a0a0f', '#12121a'],
};

export const darkShadows: ThemeShadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  glow: {
    shadowColor: '#00C853',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 6,
  },
};

// ---------------------------------------------------------------------------
// Light palette
// ---------------------------------------------------------------------------

export const lightColors: ThemeColors = {
  background: '#f5f5f7',
  surface: '#ffffff',
  glass: {
    background: 'rgba(0, 0, 0, 0.04)',
    border: 'rgba(0, 0, 0, 0.08)',
  },
  text: {
    primary: '#1a1a1a',
    secondary: '#555555',
    muted: '#999999',
  },
  accent: {
    primary: '#00C853',
    secondary: '#00BFA5',
  },
  status: {
    open: '#00C853',
    in_progress: '#FF9800',
    completed: '#9E9E9E',
  },
  error: '#c0392b',
  errorEnd: '#e74c3c',
};

export const lightGradients: ThemeGradients = {
  primary: ['#00C853', '#00BFA5'],
  error: ['#c0392b', '#e74c3c'],
  surface: ['#f5f5f7', '#ffffff'],
};

export const lightShadows: ThemeShadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  glow: {
    shadowColor: '#00C853',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
};

// ---------------------------------------------------------------------------
// Static theme tokens (theme-independent)
// ---------------------------------------------------------------------------

export const theme = {
  // Backward compat — points at dark palette
  colors: darkColors,
  gradients: darkGradients,
  shadows: darkShadows,

  typography: {
    heading1: {
      fontSize: 32,
      fontWeight: '800',
      lineHeight: 40,
    } as TextStyle,
    heading2: {
      fontSize: 24,
      fontWeight: '800',
      lineHeight: 32,
    } as TextStyle,
    heading3: {
      fontSize: 20,
      fontWeight: '700',
      lineHeight: 28,
    } as TextStyle,
    body: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    } as TextStyle,
    bodyBold: {
      fontSize: 16,
      fontWeight: '700',
      lineHeight: 24,
    } as TextStyle,
    small: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    } as TextStyle,
    caption: {
      fontSize: 13,
      fontWeight: '400',
      lineHeight: 18,
    } as TextStyle,
    badge: {
      fontSize: 11,
      fontWeight: '600',
      lineHeight: 16,
    } as TextStyle,
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 48,
  },

  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
} as const;
